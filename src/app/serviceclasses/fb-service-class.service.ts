import {ArticleModelClass} from './article-model-class';
import {Injectable, OnInit} from '@angular/core';
import {AngularFireDatabase, AngularFireList} from 'angularfire2/database';
import {AngularFireAuth} from 'angularfire2/auth';
import {UsersModelClass} from './users-model-class';


import {FileUploadModelClass} from './file-upload-model-class';
import * as firebase from 'firebase';
import {Alert} from 'selenium-webdriver';
import {Observable} from 'rxjs/Observable';
import {CommentsModelClass} from './comments-model-class';
import {Router} from '@angular/router';

@Injectable()
export class FbServiceClassService {

  private usersDBpath = '/users';
  private articlesDBpath = '/articles';
  private imagesDBpath = '/images';
  private authState: any = null;
  private usersRef: AngularFireList<UsersModelClass> = null;
  private listOfFileObjects: Array<FileUploadModelClass>;
  private articleText: ArticleModelClass;
  private progress: {percentage: number} = {percentage: 0};
  private listOfArticleImagesURL: string[];
  private arrayIndex = 0;

  // flag for subscriptions on db and actions synchronization
  isUploading = false;
  private fileNamesArrayToBeDeleted = [];
  isDeleting = false;
  private isFromHome = false;
  articlePosted = false; // router navigation protection bypass
  showNewsDeleteButtons = false; // show hide article delete buttons.

  private articlesNodesRef: AngularFireList<any>;
  private items: Observable<any[]>;

  ///////////// sharedVariables////////////
  public selectedArticleNumber = null;
  public listOfArticlesFromDB = Array<ArticleModelClass>();
  ////////////////////////////////////////

  constructor(
    private fbDb: AngularFireDatabase,
    private fbAuth: AngularFireAuth,
    private routeTo: Router
  ) {
    this.usersRef = fbDb.list(this.usersDBpath);
    this.fbAuth.authState.subscribe((auth) => {
      this.authState = auth;
    });
  }

  getIsFromHomeStatus() {
    return this.isFromHome;
  }

  setIsFromHomeStatus(status: boolean) {
    this.isFromHome = status;
  }


  get getAuthStateVar() {
    return this.authState;
  }

  // user auth is registered in FB separateley by FB
  registerUser(userModel: UsersModelClass, email: string, password: string) { // AUTH
    return this.fbAuth.auth.createUserWithEmailAndPassword(email, password)
      .then((user) => { // success
        this.authState = user;
        this.usersRef.update(this.authState.uid, userModel); // create user db with the same user id as in auth
      });
  }

  private getUsersList(): AngularFireList<UsersModelClass> { // R
    return this.usersRef;
  }
  private updateUser(key: string, value: any) {
    return this.usersRef.update(key, value); // U
  }
  private deleteUser(key: string) { // D
    return this.usersRef.remove(key);
  }

  // get a single node particular data by node key.. which it will be subed to in componentTS!
  // otherwise all sort of problem returning live data from here will occur!
  isLoggedInUserManager() {
    return this.fbDb.object(this.usersDBpath + '/' + this.currentUserId());
  }

  // get current user data
  getCurrentUserData() {
    return this.fbDb.list(this.usersDBpath + '/' + this.currentUserId()).valueChanges();
  }

  getListOfUsersNodes(): AngularFireList<UsersModelClass> {
    return this.usersRef;
  }


  // log in
  emailLogin(email: string, password: string) {
    return this.fbAuth.auth.signInWithEmailAndPassword(email, password)
      .then((user) => {
        this.authState = user;
        this.routeTo.navigateByUrl('/about', {skipLocationChange: true}).then(() =>
          this.routeTo.navigate(['../home']));
      });
  }

  // log out
  logOut() {
    this.fbAuth.auth.signOut();
    this.authState = null;
  }
  // Returns true if user is logged in
  private get authenticated(): boolean {
    return this.authState !== null;
  }
  private updateUserData(appComp): void {
    // Writes user name and email to realtime db
    // useful if your app displays information about users or for admin features
  }

  // Returns current user UID
  public currentUserId(): string {
    return this.authenticated ? this.authState.uid : 'falseE';
  }


  // CRUD files
  // upload single file
  uploadArticle(articleText: ArticleModelClass, listOfFileToBeUploaded: Array<FileUploadModelClass>, progress: {percentage: number}) {
    const currentUserData = this.getCurrentUserData();
    if (currentUserData != null) {
      currentUserData.subscribe(res => {
        const d = new Date();
        const date = [{da: d.getDate(), mo: d.getMonth() + 1, ye: d.getFullYear(), ho: d.getHours(), mi: d.getMinutes(), }];
        this.listOfFileObjects = listOfFileToBeUploaded; // is the same exact array yes! its not a copy/clone
        this.progress = progress;
        this.articleText = articleText;
        articleText.aAuthor = res[3] + '';
        articleText.dateCreatedAt = date;
        if (listOfFileToBeUploaded.length !== 0) {
          this.pushSingleFileToStorage(); // first push all images to storage && gather their
        } else {
          this.uploadArticleText();
        }
      });
    }
  }

  // push comments/replies to a selected article.
  uploadComment(commentModelClass: CommentsModelClass) {
    const currentUserData = this.getCurrentUserData();
    if (currentUserData != null) {
      currentUserData.subscribe(res => {
        const d = new Date();
        commentModelClass.commenterName = res[3] + '';
        commentModelClass.isAdmin = res[2] as boolean;

        const date = [{da: d.getDate(), mo: d.getMonth() + 1, ye: d.getFullYear(), ho: d.getHours(), mi: d.getMinutes(), }];
        commentModelClass.date = date;
        const commentsParentArticleKey = this.listOfArticlesFromDB[this.selectedArticleNumber].$key;
        const replyCommentParentKey = commentModelClass.parentCommentKey;

        const commentCounter = this.listOfArticlesFromDB[this.selectedArticleNumber].nrOfComments;
        const updateCountRef = this.fbDb.list(`${this.articlesDBpath}`);
        updateCountRef.update(commentsParentArticleKey, {nrOfComments: commentCounter + 1});

        if (commentModelClass.parentCommentKey === '') { // its the first comment
          // tslint:disable-next-line:max-line-length
          const commentPath = this.fbDb.list(`${this.articlesDBpath}/${commentsParentArticleKey}/${'comments'}`);
          commentPath.push(commentModelClass).then((res2) => {
            alert('Comment posted!');
          });
        } else if (replyCommentParentKey !== '') {
          // tslint:disable-next-line:max-line-length //PS! works better when in line!
          const commentPath = this.fbDb.list(`${this.articlesDBpath}/${commentsParentArticleKey}/${'comments'}/${replyCommentParentKey}/${'replies'}`);
          commentPath.push(commentModelClass).then((res3) => {
            alert('Reply posted!');
          });
          //  console.log(replyCommentParentKey, '<- rck.replies.push');
        }
      });
    }
  }

  // push replies to corresponding comment parent
  addLikeToAComment(articleKey: string, commentKey: string, isReply: boolean, parentKey) {
    let likedCommentDbPath;
    const thisUserId = this.currentUserId();
    if (isReply) {
      // tslint:disable-next-line:max-line-length
      likedCommentDbPath = this.fbDb.list(`${this.articlesDBpath}/${articleKey}/${'comments'}/${parentKey}/${'replies'}/${commentKey}/${'likes'}`);
    } else {
      likedCommentDbPath = this.fbDb.list(`${this.articlesDBpath}/${articleKey}/${'comments'}/${commentKey}/${'likes'}`);
    }
    // push liked id onto replies
    likedCommentDbPath.push(thisUserId).then((res2) => {
      // console.log('Comment liked!');
    });
  }

  private pushSingleFileToStorage() {
    const aPoppedfile = this.listOfFileObjects.pop();
    const storageRef = firebase.storage().ref();
    const uploadTask = storageRef.child(`${this.imagesDBpath}/${aPoppedfile.file.name}`).put(aPoppedfile.file); // this is the file saver!

    uploadTask.on(firebase.storage.TaskEvent.STATE_CHANGED, (snapshot) => {
      // in progress
      const snap = snapshot as firebase.storage.UploadTaskSnapshot;
      this.progress.percentage = Math.round((snap.bytesTransferred / snap.totalBytes) * 100);
    }, (error) => {
      // fail
      // console.log(error);
      alert('Something went wrong!\n Please try again');
    }, () => {
      // success
      const url = aPoppedfile.url = uploadTask.snapshot.downloadURL;

      const fileName = aPoppedfile.name = aPoppedfile.file.name;
      // console.log(fileName, 'fileName://///////////');
      this.articleText.articleImagesURLs.push(url);
      if (fileName != null) {
        this.articleText.articleImagesNames.push(fileName);
      }
      // this.saveImageInDBstorage(aPoppedfile);
      if (this.listOfFileObjects.length >= 1) {
        // this.progress.percentage = 0; // reset, progress root is in component ts
        this.pushSingleFileToStorage();
      } else {
        // console.log('DONE uploading images..////');
        // console.log(this.articleText.articleImagesURLs, 'urls in the article class ready!');
        this.uploadArticleText();
      }
    });
  }

  private uploadArticleText() {
    this.fbDb.list(`${this.articlesDBpath}/`).push(this.articleText).then((res) => { // promise (when done.. do something)
      this.isUploading = false;
      this.articlePosted = true;
      this.routeTo.navigate(['../home']);
      this.articlePosted = false;
    });
  }

  // load all the articles nodes into the AngularFireList<any> to refer to it..
  getArticlesFromDB() { // R
    this.articlesNodesRef = this.fbDb.list(this.articlesDBpath);
    return this.articlesNodesRef;
  }

  deleteArticle(article: ArticleModelClass) {
    this.isDeleting = true;
    const articleHasImages = (article.articleImagesNames != null) ? true : false;
    const storageRef = firebase.storage().ref();

    if (articleHasImages) {
      for (const key in article.articleImagesNames) { // if it has images
        if (article.articleImagesNames.hasOwnProperty(key)) {
          const fileName = article.articleImagesNames[key];
          // console.log(fileName, '|||delete;;;;');
          storageRef.child(`${this.imagesDBpath}/${fileName}`).delete();
        }
      }
      this.fbDb.list(`${this.articlesDBpath}/`).remove(article.$key);
      // console.log('also article delete!');
    } else {
      // console.log('just article delete!');
      this.fbDb.list(`${this.articlesDBpath}/`).remove(article.$key);
    }
    this.routeTo.navigateByUrl('/about', {skipLocationChange: true}).then(() =>
          this.routeTo.navigate(['../home']));
    this.isDeleting = false;
  }

  // deleteFileUpload(fileUpload: FileUploadModelClass) { // D
  //   this.deleteFileDatabase(fileUpload.$key)
  //     .then(() => {
  //       this.deleteFileStorage(fileUpload.name);
  //     })
  //     .catch(error => console.log(error));
  // }

  // private deleteFileDatabase(key: string) { // D
  //   return this.fbDb.list(`${this.imagesDBpath}/`).remove(key);
  // }

  // private deleteFileStorage(fileName: string, key: string) { // D
  //   const storageRef = firebase.storage().ref();
  //   storageRef.child(`${this.imagesDBpath}/${fileName}`).delete().then(() => {
  //     console.log('deleted///');
  //     // if (this.fileNamesArrayToBeDeleted.length === 0) {
  //     //   console.log('deleted/// complete!');
  //     //   this.fbDb.list(`${this.articlesDBpath}/`).remove(this.tempArticleToBeRemovedKey);
  //     //   this.isDeleting = false;
  //     // }
  //   });
  // }

}


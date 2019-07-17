import {Component, ElementRef, ViewChild, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';

import {FbServiceClassService} from '../serviceclasses/fb-service-class.service';
import {ArticleModelClass} from './../serviceclasses/article-model-class';
import {CommentsModelClass} from './../serviceclasses/comments-model-class';
import {_} from '@biesbjerg/ngx-translate-extract/dist/utils/utils';
import {TranslateService} from '@ngx-translate/core';
import Swal from 'sweetalert2/dist/sweetalert2.js';


@Component({
  selector: 'app-comments',
  templateUrl: './comments.component.html',
  styleUrls: ['./comments.component.css'],
})

export class CommentsComponent implements OnInit {
  @ViewChild('cmShowInfoModal') showInfoButton: ElementRef;
  commentPostForm: FormGroup;
  replyPostForm: FormGroup;
  parentCommentKey = '';
  infoModalMessage;
  alertColor;

  ///////// displayData////////////////
  //  thisArticlesCommentsList = Array<CommentsModelClass>();
  allCommentLists = [];
  listOfArticlesFromDB: ArticleModelClass[];
  likesListPerComment = [];
  commentsTimeStamp = [];


  constructor(
    private formBuilder: FormBuilder,
    private fbService: FbServiceClassService,
    private translateService: TranslateService
  ) {
    this.replyPostForm = formBuilder.group({
      'commentText': [null, Validators.compose([Validators.required])],
    });
    this.commentPostForm = formBuilder.group({
      'commentText': [null, Validators.compose([Validators.required])],
    });
  }

  ngOnInit() {
    if (!this.fbService.isUploading) {
      const x = this.fbService.getArticlesFromDB();
      x.snapshotChanges().subscribe(item => {
        // download articles data from db into here, on start. ... updates automatically (subscriped!)
        this.listOfArticlesFromDB = Array<ArticleModelClass>();
        item.forEach(element => {
          const y = element.payload.toJSON();
          y['$key'] = element.key;
          this.listOfArticlesFromDB.push(y as ArticleModelClass);
        });
        // this.listOfArticlesFromDB.reverse();
        this.initCommentsData();
      });
    }
  }

  // called form parent to initialized view dataes for comments.
  initCommentsData() {
    const selectedArticleIndex = this.getSelectedARticleIndex();
    const articleComments = this.listOfArticlesFromDB[selectedArticleIndex].comments;
    if (articleComments != null) {
      const mainCommentsList = []; // temporary array to hold mainCommentsList objs to array conversion
      const commentReplies = []; // temporary array to hold replyComments objs to array conversion
      this.allCommentLists = []; // all comments of selected article in order
      this.likesListPerComment = []; // same .. must be reset at every change!
      this.commentsTimeStamp = [];
      Object.keys(articleComments).forEach((key) => {
        mainCommentsList.push({
          $key: key,
          commenterName: articleComments[key].commenterName,
          isAdmin: articleComments[key].isAdmin,
          replies: articleComments[key].replies,
          likes: articleComments[key].likes,
          date: articleComments[key].date,
          commentText: articleComments[key].commentText,
          parentCommentKey: articleComments[key].parentCommentKey,
          isAreply: articleComments[key].isAreply,
          at: articleComments[key].at
        });
      });
      const allCommentsInOrder = [];
      for (let i = 0; i < mainCommentsList.length; i++) {
        allCommentsInOrder.push(mainCommentsList[i]);
        const repliedCommentLists = mainCommentsList[i].replies;
        if (repliedCommentLists != null) { // for it's every replies push them next after main comment pushed.
          Object.keys(repliedCommentLists).forEach((key) => {
            allCommentsInOrder.push({
              $key: key,
              commenterName: repliedCommentLists[key].commenterName,
              isAdmin: repliedCommentLists[key].isAdmin,
              replies: repliedCommentLists[key].replies,
              likes: repliedCommentLists[key].likes,
              date: repliedCommentLists[key].date,
              commentText: repliedCommentLists[key].commentText,
              parentCommentKey: repliedCommentLists[key].parentCommentKey,
              isAreply: repliedCommentLists[key].isAreply,
              at: repliedCommentLists[key].at
            });
          });
        }
      }
      this.allCommentLists = [...allCommentsInOrder];

      // init likes as well
      let singleCommentLikes = [];
      for (let i = 0; i < this.allCommentLists.length; i++) {
        const thisCommentsLikesFromDb = this.allCommentLists[i].likes;
        if (thisCommentsLikesFromDb) {
          Object.keys(thisCommentsLikesFromDb).forEach((key) => {
            singleCommentLikes.push(thisCommentsLikesFromDb[key]);
          });
          this.likesListPerComment.push(singleCommentLikes);
          singleCommentLikes = [];
        } else {
          this.likesListPerComment.push(singleCommentLikes);
        }
        // current date in array
        const d = new Date();
        const nowD = [{da: d.getDate(), ho: d.getHours(), mi: d.getMinutes(), mo: d.getMonth() + 1, ye: d.getFullYear()}];
        // comments date in array
        const cD = this.allCommentLists[i].date[0]; // single comments day: {da: 3, ho: 11, mi: 20, mo: 2, ye: 2019}
        const show = '';
        const da = nowD[0].da - cD.da;
        const ho = nowD[0].ho - cD.ho;
        const mi = nowD[0].mi - cD.mi;
        const mo = nowD[0].mo - cD.mo;
        const ye = nowD[0].ye - cD.ye;

        if (ye !== 0) {
          (ye >= 2) ? this.commentsTimeStamp.push(ye + ' Years a go') : this.commentsTimeStamp.push(ye + ' Year a go');
        } else if (mo !== 0) {
          (mo >= 2) ? this.commentsTimeStamp.push(mo + ' Months a go') : this.commentsTimeStamp.push(mo + ' Month a go');
        } else if (da !== 0) {
          (da >= 2) ? this.commentsTimeStamp.push(da + ' Days a go') : this.commentsTimeStamp.push(da + ' Day a go');
        } else if (ho !== 0) {
          (ho >= 2) ? this.commentsTimeStamp.push(ho + ' Hours a go') : this.commentsTimeStamp.push(ho + ' Hour a go');
        } else if (mi !== 0) {
          (mi >= 2) ? this.commentsTimeStamp.push(mi + ' Minutes a go') : this.commentsTimeStamp.push(mi + ' Minute a go');
        } else {
          this.commentsTimeStamp.push('Just now');
        }


      }
      // console.log(this.allCommentLists, 'AllCommentslist/////');
      // console.log(this.likesListPerComment, 'LikesListPerComment/////');
    } else {
      this.allCommentLists = []; // reset
      this.likesListPerComment = [];
    }
    // console.log('initViewUpdated!!');
  }

  getSelectedARticleIndex() {
    let selectedArticleIndex: number = this.fbService.selectedArticleNumber;
    if (selectedArticleIndex === null) {
      try {
        selectedArticleIndex = +localStorage.getItem('articleIndex');
        this.fbService.selectedArticleNumber = selectedArticleIndex;
        if (!((selectedArticleIndex < 30) && (selectedArticleIndex >= 0))) { // 30 = number of total article viewable
          // console.log('nope ;) article index!... 0 selected');
          selectedArticleIndex = 0;
        }
      } catch (error) {
        // console.log('nope ;) article index!...0 selected');
        selectedArticleIndex = 0;
      }
    }
    return selectedArticleIndex;
  }

  // add or remove like from a comment
  registerLikes(commentIndex) {
    if (this.fbService.currentUserId() === 'falseE') {
      this.translateService.get('home.info_please_sign_in').subscribe((res: string) => {
        this.showToast(res, 'info');
      });
      return;
    }
    const articleKey = [...this.listOfArticlesFromDB][this.getSelectedARticleIndex()].$key;
    const commentKey = this.allCommentLists[commentIndex].$key;
    const isReply = this.allCommentLists[commentIndex].isAreply;
    const parentKey = this.allCommentLists[commentIndex].parentCommentKey;

    const currentUserId = this.fbService.currentUserId();
    const thisCommentsLIkes = this.likesListPerComment[commentIndex];
    const hasLiked = thisCommentsLIkes.includes(currentUserId);

    if (!hasLiked) { // user has not liked this comment
      this.fbService.addLikeToAComment(articleKey, commentKey, isReply, parentKey);
    } else {
      this.translateService.get('home.info_youve_already_liked').subscribe((res: string) => {
        this.showToast(res, 'info');
      });
    }
  }

  // sets the clicked comment key for reply identification
  replyKeyClicked(commentIndex) {
    const replyCommentParentKey = this.allCommentLists[commentIndex].parentCommentKey;
    const mainCommentKey = this.allCommentLists[commentIndex].$key;
    if (replyCommentParentKey !== '') {
      this.parentCommentKey = replyCommentParentKey;
    } else {
      this.parentCommentKey = mainCommentKey;
    }
    // this.parentCommentKey = ;
  }


  postComment(post, i) {
    if (this.fbService.currentUserId() === 'falseE') {
      // this.infoModalMessage = _('home.info_please_sign_in');
      // this.showInfoModal();
      this.translateService.get('home.info_please_sign_in').subscribe((res: string) => {
        this.showToast(res, 'info');
      });
      return;
    }
    this.commentPostForm.reset();
    this.replyPostForm.reset();
    const date = [];
    const isAreply = this.parentCommentKey !== ''; // its not a reply if it does not have parent key
    let replyTo;
    if (isAreply) {
      replyTo = '@ ' + this.allCommentLists[i].commenterName;
    } else {
      replyTo = '';
    }
    const commentPost = new CommentsModelClass('', false, '', date, post.commentText, this.parentCommentKey, isAreply, replyTo);
    this.fbService.uploadComment(commentPost);
    this.parentCommentKey = '';
  }

  cancelComment() {
    this.replyPostForm.reset();
  }

  showInfoModal() {
    this.showInfoButton.nativeElement.click();
  }

  showToast(res, type) {
    const Toast = Swal.mixin({
      toast: true,
      position: 'top',
      showConfirmButton: false,
      timer: 5000
    });

    Toast.fire({
      type: type,
      title: res
    });
  }

}

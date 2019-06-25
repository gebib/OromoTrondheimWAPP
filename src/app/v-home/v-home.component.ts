import 'hammerjs';

import {Component, HostListener, OnDestroy, OnInit} from '@angular/core';
import {NavigationStart, Router} from '@angular/router';
import {AngularFireList} from 'angularfire2/database';
import {NgxGalleryAnimation, NgxGalleryImage, NgxGalleryOptions} from 'ngx-gallery';

import {ArticleModelClass} from '../serviceclasses/article-model-class';
import {FbServiceClassService} from './../serviceclasses/fb-service-class.service';


@Component({
  selector: 'app-v-home',
  templateUrl: './v-home.component.html',
  styleUrls: ['./v-home.component.css']
})

export class VHomeComponent implements OnInit, OnDestroy {
  galleryOptions: NgxGalleryOptions[];
  // galleryImages: NgxGalleryImage[];
  listOfNgxGalleries: Array<NgxGalleryImage>[];

  listOfArticlesFromDB: ArticleModelClass[];

  public innerWidth: number;
  public innerHeight: number;
  public textTrailOffAt: number;
  public articleImageWidth: number;
  public imageDivHeight: number;

  public aTitle: string[] = [];
  public aDate: string[] = [];
  public aContent: string[] = [];
  public aAuthor: string[] = [];
  public ammountComments: number[] = [];
  public aTrailingDots: string;
  public setInnerConteinerHeight = 0;

  public showNewsDeleteButtons = false;
  public isFromToday = [];


  // Dynamic div width and height detection exist!
  // truncating text with pipe of string length is >? : ..
  public hasImage: boolean[] = [];
  public dataBase: AngularFireList<any>;


  constructor(
    private routeTo: Router,
    private fbService: FbServiceClassService) {}

  ngOnInit() {
    this.innerWidth = window.innerWidth;
    this.innerHeight = window.innerHeight;
    // tslint:disable-next-line:max-line-length
    this.setTextTruncateAT(); // <<<<<<<<<<<<<
    //////////////////// gallery stuff////
    this.galleryOptions = [
      {
        // image: false, for only thumbnails.///////////
        width: '100%',
        height: '100%',
        thumbnailsColumns: 4,
        imageAnimation: NgxGalleryAnimation.Slide,
        thumbnailsMargin: 0,
        thumbnailMargin: 2,
        imageAutoPlay: false,
        thumbnailsRemainingCount: true,
        imageArrows: false,
      }
    ];
    ///////// inits////////////
    // this.galleryImages = [];
    this.listOfNgxGalleries = [];
    /////////////////////
    if (!this.fbService.isUploading) {
      this.dataBase = this.fbService.getArticlesFromDB();
      this.dataBase.snapshotChanges().subscribe(item => {
        // download articles data from db into here, on start. ... updates automatically (subscriped!)
        this.listOfArticlesFromDB = Array<ArticleModelClass>();

        try {
          item.forEach(element => {
            const y = element.payload.toJSON();
            y['$key'] = element.key;
            this.listOfArticlesFromDB.push(y as ArticleModelClass);
          });
        } catch (error) {
          console.log('error!!', error);
        }
        this.makeViewData();
      });
    }

    this.routeTo.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        if (event.url === '/i-nf-edit') {
          this.fbService.setIsFromHomeStatus(true);
        } else {
          this.fbService.setIsFromHomeStatus(false);
        }
      }
    });

  }

  makeViewData() {
    let t: NgxGalleryImage[];
    this.listOfNgxGalleries = [];
    this.aTitle = [];
    this.aContent = [];
    this.aAuthor = [];
    this.aDate = [];
    // this.listOfArticlesFromDB.reverse();
    for (let articleNr = this.listOfArticlesFromDB.length - 1; articleNr >= 0; articleNr--) {
      // operation for every article
      const articleHasImage = this.listOfArticlesFromDB[articleNr].articleImagesURLs != null;
      this.hasImage.push(articleHasImage);
      t = [];
      if (this.listOfArticlesFromDB[articleNr].articleImagesURLs != null) { // a single array of images to one article.
        const imageUrlListArray = this.listOfArticlesFromDB[articleNr].articleImagesURLs;
        try {
          Object.keys(imageUrlListArray).forEach((key) => {
            t.push({
              small: imageUrlListArray[key],
              medium: imageUrlListArray[key],
              big: imageUrlListArray[key]
            });
          });
        } catch (error) {
          // key might be null
        }

        this.listOfNgxGalleries.push(t);
      } else {
        this.listOfNgxGalleries.push(t);
      }
      // console.log(t);
      // console.log(this.listOfNgxGalleries);
      this.aTitle.push(this.listOfArticlesFromDB[articleNr].articleTitle);
      this.aContent.push(this.listOfArticlesFromDB[articleNr].articleText);
      this.aAuthor.push(this.listOfArticlesFromDB[articleNr].aAuthor);
      const d = this.listOfArticlesFromDB[articleNr].dateCreatedAt[0];
      this.aDate.push(d.da + '.' + d.mo + '.' + d.ye);    // this.aComments
      this.ammountComments.push(this.listOfArticlesFromDB[articleNr].nrOfComments);

      const today = new Date();
      const dd = today.getDate();
      const mm = today.getMonth() + 1; // January is 0!
      const yyyy = today.getFullYear();
      // allow only if user is manager and the article is from today
      if (d.da === dd && d.mo === mm && d.ye === yyyy) { // is from today
        this.isFromToday.push(true);
      } else {
        this.isFromToday.push(false);
      }
    }// end for
    this.isUserManager(); // enable disable adminstration.
  }

  // live windows event (in this case resizing event listener)
  @HostListener('window:resize', ['$event'])
  onResize(event) {
    this.innerHeight = window.innerHeight;
    this.innerWidth = window.innerWidth;
    this.setTextTruncateAT();
  }



  private setTextTruncateAT() {
    if (this.innerWidth < 1201) {
      this.textTrailOffAt = 240;
      this.articleImageWidth = 20;
      this.imageDivHeight = 150;
    }
    if (this.innerWidth < 993) {
      this.textTrailOffAt = 120;
      this.articleImageWidth = 21;
      this.imageDivHeight = 110;
    }
    if (this.innerWidth > 1201) {
      this.textTrailOffAt = 450;
      this.articleImageWidth = 20;
      this.imageDivHeight = 150;
    }
  }

  private viewArticle(articleIndex, type, event) {
    event.stopPropagation();
       const focusedIndex = (this.listOfArticlesFromDB.length - 1) - articleIndex;
    // call types
    if (type === -1) { // view clicked article
      // localStorage.setItem('articleIndex', articleIndex + '');
      this.fbService.selectedArticleNumber = focusedIndex;
      // this.routeTo.navigate(['../article', 'a' + articleIndex]);
      this.routeTo.navigate(['/article', focusedIndex]);
    } else if (type === -2) {
      // console.log('-2 showing images'); // depd
    } else if (type === -3) { // delete article
      this.fbService.isDeleting = true;
      this.fbService.deleteArticle(this.listOfArticlesFromDB[focusedIndex]);
    }
  }

  // save selected article inex on local storage else article will load article at index 0 on refresh
  ngOnDestroy() {
    // TODO
  }

  // check if adminstrator is signed in.
  private isUserManager() {
    let isUserManager;
    const nodeData = this.fbService.isLoggedInUserManager();
    nodeData.snapshotChanges().subscribe(action => {
      try {
        isUserManager = action.payload.val().isManager;
      } catch (error) {
        // null pointer error
      }
      if (isUserManager) {
        this.showNewsDeleteButtons = true;
      } else {
        this.showNewsDeleteButtons = false;
      }
    });
  }
}


import {CommentsComponent} from './../comments/comments.component';
import {ArticleModelClass} from './../serviceclasses/article-model-class';
import {Router} from '@angular/router';

import {Component, OnInit, ViewChild, OnDestroy} from '@angular/core';
import {NgxGalleryOptions, NgxGalleryImage, NgxGalleryAnimation} from 'ngx-gallery';
import 'hammerjs';
import {FbServiceClassService} from '../serviceclasses/fb-service-class.service';
import {storage} from 'firebase';
import {ActivatedRoute} from '@angular/router';



@Component({
  selector: 'app-i-article',
  templateUrl: './i-article.component.html',
  styleUrls: ['./i-article.component.css'],
})
export class IArticleComponent implements OnInit, OnDestroy {

  @ViewChild(CommentsComponent) commentsChild: CommentsComponent;

  galleryOptions: NgxGalleryOptions[];
  galleryImages: NgxGalleryImage[];

  selectedArticleIndex: any; // the active router link will provide, selected article index!
  sub: any;

  articleTitle: string;
  articleText: string;
  articleDate: string;
  articleAuthor: string;
  numberOfComments: number;

  listOfArticlesFromDB: ArticleModelClass[];
  listOfNgxGalleries: Array<NgxGalleryImage>[];
  public aTitle: string[] = [];
  public aDate: string[] = [];
  public aContent: string[] = [];
  public aAuthor: string[] = [];
  public ammountComments: number[] = [];
  public hasImage: boolean[] = [];

  // flag for ngIf to show or not show gallery
  public showGallery = false;

  constructor(
    private fbService: FbServiceClassService,
    private route: ActivatedRoute,
    private routeTo: Router
  ) {
  }

  ngOnInit() {
    // tslint:disable-next-line:max-line-length
    this.galleryOptions = [
      {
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
        if (!this.fbService.isDeleting) {
          this.makeViewData();
        }
        this.fbService.listOfArticlesFromDB = this.listOfArticlesFromDB;
      });
    }


    /*  RADIX? string number type identifier!
      if the string begins with "0x", the radix is 16 (hexadecimal)
      If the string begins with "0", the radix is 8 (octal). This feature is deprecated
      If the string begins with any other value, the radix is 10 (decimal)*/

    /// get the route link
    // this.sub = parseInt(this.route.snapshot.paramMap.get('id'), 10);

    this.sub = this.route.params.subscribe(params => {
      this.selectedArticleIndex = params['id'];
    });
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  makeViewData() {
    // check if invalid index is read from the link
    if ((this.selectedArticleIndex > this.listOfArticlesFromDB.length - 1) || (this.selectedArticleIndex < 0)) {
      this.routeTo.navigate(['../page-not-found']);
      return;
    }// return if the page length is invalid

    let t: NgxGalleryImage[];
    this.listOfNgxGalleries = [];
    this.aTitle = [];
    this.aContent = [];
    this.aAuthor = [];
    this.aDate = [];
    // this.listOfArticlesFromDB.reverse();
    for (let articleNr = 0; articleNr < this.listOfArticlesFromDB.length; articleNr++) {
      // operation for every article
      const articleHasImage = ((this.listOfArticlesFromDB[articleNr].articleImagesURLs == null) ? false : true);
      this.hasImage.push(articleHasImage);
      t = [];
      if (this.hasImage[articleNr]) { // a single array of images to one article.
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
          // cannot convert object to ...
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
      // this.ammountComments.push(this.listOfArticlesFromDB[articleNr].comments.length);
    }// end for

    // let selectedArticleIndex: number = this.fbService.selectedArticleNumber; ///////////////////////////////////////////////////////////

    // if (selectedArticleIndex === null) {
    //   try {
    //     selectedArticleIndex = + this.getSelectedARticleIndex();
    //     this.fbService.selectedArticleNumber = selectedArticleIndex;
    //     if (!((selectedArticleIndex < this.aContent.length) && (selectedArticleIndex >= 0))) {
    //       console.log('nope ;) article index!... 0 selected');
    //       selectedArticleIndex = 0;
    //     }
    //   } catch (error) {
    //     console.log('nope ;) article index!...0 selected');
    //     selectedArticleIndex = 0;
    //   }
    // }
    this.articleTitle = this.aTitle[this.selectedArticleIndex];
    this.articleDate = this.aDate[this.selectedArticleIndex];
    this.galleryImages = this.listOfNgxGalleries[this.selectedArticleIndex];
    this.articleText = this.aContent[this.selectedArticleIndex];
    this.articleAuthor = this.aAuthor[this.selectedArticleIndex];
    this.numberOfComments = this.ammountComments[this.selectedArticleIndex];

    if (this.galleryImages.length === 0) {
      this.showGallery = false;
    } else {
      this.showGallery = true;
    }
    //  this.commentsChild.initCommentsData(this.listOfArticlesFromDB, selectedArticleIndex); // initiate child view data as well.
  }

  getSelectedARticleIndex() {
    return localStorage.getItem('articleIndex');
  }

}

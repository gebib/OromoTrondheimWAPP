import {Component, OnInit, ElementRef, ViewChild} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {Router} from '@angular/router';
import {GALLERY_CONF, GALLERY_IMAGE, NgxImageGalleryComponent} from 'ngx-image-gallery';

import {ArticleModelClass} from './../serviceclasses/article-model-class';
import {FbServiceClassService} from './../serviceclasses/fb-service-class.service';
import {FileUploadModelClass} from './../serviceclasses/file-upload-model-class';

@Component({
  selector: 'app-i-nf-edit',
  templateUrl: './i-nf-edit.component.html', // change??.. test git
  styleUrls: ['./i-nf-edit.component.css'],
})
export class INfEditComponent implements OnInit {
  hideArticlePostSpinner: boolean;
  checkPostNotNull: boolean;
  articlePostForm: FormGroup;
  selectedFiles: FileList;
  fileModelClass: FileUploadModelClass;
  listOfSrcUrls = new Array<any>();
  progress: {percentage: number} = {percentage: 0};
  previewImagesWidth = 10;
  uploadSet: boolean; // used in the html for *ngIf percentage..


  editorConfig = { // JSON config for rich text editor
    'editable': true,
    'spellcheck': true,
    'height': '350px',
    'minHeight': '0',
    'width': 'auto', // autoset
    'minWidth': '0',
    'translate': 'yes',
    'enableToolbar': true,
    'showToolbar': true,
    'placeholder': 'Article text...',
    'imageEndPoint': '',
    'toolbar': [
      ['bold', 'italic', 'underline', 'removeFormat'],
      ['fontSize', 'color', 'horizontalLine', 'delete', 'removeFormat'],
      ['justifyLeft', 'justifyCenter', 'justifyRight', 'justifyFull', 'indent', 'outdent'],
      ['cut', 'copy', 'undo', 'redo'],
      ['orderedList', 'unorderedList'],
      ['link', 'blockquote', 'removeBlockquote']
    ]
  };


  // it gets a refference to the child, and we can use this to check if the form is dirty etc..
  @ViewChild('myForm') public articleEditForm: FormGroup;
  // get reference to gallery component
  @ViewChild(NgxImageGalleryComponent) ngxImageGallery: NgxImageGalleryComponent;

  @ViewChild('articleUploadButton') uploadArticleButton: ElementRef;
  @ViewChild('articlePhotoButton') uploadImageButton: ElementRef;

  // gallery configuration
  conf: GALLERY_CONF = {
    imageOffset: '0px',
    showDeleteControl: false,
    showImageTitle: false,
  };

  // gallery images
  images: GALLERY_IMAGE[] = [
    {
      url: 'https://images.pexels.com/photos/669013/pexels-photo-669013.jpeg?w=1260',
      altText: 'woman-in-black-blazer-holding-blue-cup',
      title: 'woman-in-black-blazer-holding-blue-cup',
      thumbnailUrl: 'https://images.pexels.com/photos/669013/pexels-photo-669013.jpeg?w=60'
    },
    {
      url: 'https://images.pexels.com/photos/669006/pexels-photo-669006.jpeg?w=1260',
      altText: 'two-woman-standing-on-the-ground-and-staring-at-the-mountain',
      extUrl: 'https://www.pexels.com/photo/two-woman-standing-on-the-ground-and-staring-at-the-mountain-669006/',
      thumbnailUrl: 'https://images.pexels.com/photos/669006/pexels-photo-669006.jpeg?w=60'
    },
  ];



  constructor(
    private formBuilder: FormBuilder,
    private fbService: FbServiceClassService,
    private routeTo: Router
  ) {
    this.articlePostForm = formBuilder.group({
      'postTitle': [null, Validators.compose([Validators.required])],
      'postText': [null, Validators.compose([Validators.required])]
    });
  }

  public options: Object = {
    placeholderText: 'Edit Your Content Here!',
    charCounterCount: false
  };

  ngOnInit() {
    this.checkPostNotNull = false; // enable disable article post button!.
    this.hideArticlePostSpinner = true; // show or hide the post spinner
    this.isUserManager(); // check if it is admin navigating to here!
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
      if (!isUserManager) { // prevent other users from posting article.
        this.routeTo.navigate(['../home']);
      }
    });
  }


  // add selected files to be uploaded into array from file browser
  selectedArticleFiles(event) {
    const arrayOfFiles = event.target.files;
    this.selectedFiles = arrayOfFiles;
    for (let i = 0; i < arrayOfFiles.length; i++) {
      // preview file before upload!
      const reader = new FileReader();
      reader.onload = (e) => {
        if (this.listOfSrcUrls.indexOf(reader.result) < 0) { // pic does not exist in the temp array
          this.listOfSrcUrls.push(reader.result);
        }
      };
      reader.readAsDataURL(arrayOfFiles.item(i));
    }
  }

  // clearPhotos clears temp photo in array before upload
  clearPhotos = () => {
    this.listOfSrcUrls.pop();
    console.log('clear OK');
  }

  // remove some of selected images.. before upload
  deleteImage = (e) => {
    this.listOfSrcUrls.splice(e, 1);
    if (this.listOfSrcUrls.length === 0) {
      this.listOfSrcUrls = new Array<any>();
    }
  }

  // upload files
  postArticle(post) {
    this.uploadArticleButton.nativeElement.disabled = true;
    this.uploadImageButton.nativeElement.disabled = true;
    // (this.hideArticlePostSpinner) ? this.hideArticlePostSpinner = false : this.hideArticlePostSpinner = true;
    this.fbService.isUploading = true;
    this.uploadSet = true;
    const listOfFileUploadModelClasses = new Array<FileUploadModelClass>();
    const articleText = new ArticleModelClass(post.postTitle, post.postText, new Array<string>(), 0);
    // const uuidv1 = require('uuid/v1'); // unique file names!

    if (this.selectedFiles) { // if it contains a file === true
      for (let i = 0; i < this.selectedFiles.length; i++) {
        const file = this.selectedFiles.item(i);

        // file.name = uuidv1() + file.name;  how to change file name so all phots has unique names ....

        const currentfileUPload = new FileUploadModelClass(file);
        listOfFileUploadModelClasses.push(currentfileUPload);
      }
    }
    this.fbService.uploadArticle(articleText, listOfFileUploadModelClasses, this.progress);
  }

  // gallery methods
  // METHODS
  // open gallery
  openGallery(index: number = 0) {
    this.ngxImageGallery.open(index);
  }

  // close gallery
  closeGallery() {
    this.ngxImageGallery.close();
  }

  // set new active(visible) image in gallery
  newImage(index: number = 0) {
    this.ngxImageGallery.setActiveImage(index);
  }

  // next image in gallery
  // nextImage(index: number = 0) {
  //   this.ngxImageGallery.next(index);
  // }

  // // prev image in gallery
  // prevImage(index: number = 0) {
  //   this.ngxImageGallery.prev(index);
  // }

  // /**************************************************/

  // // EVENTS
  // // callback on gallery opened
  // galleryOpened(index) {
  //   console.info('Gallery opened at index ', index);
  // }

  // // callback on gallery closed
  // galleryClosed() {
  //   console.info('Gallery closed.');
  // }

  // // callback on gallery image clicked
  // galleryImageClicked(index) {
  //   console.info('Gallery image clicked with index ', index);
  // }

  // // callback on gallery image changed
  // galleryImageChanged(index) {
  //   console.info('Gallery image changed to index ', index);
  // }

  // // callback on user clicked delete button
  // deleteImage(index) {
  //   console.info('Delete image at index ', index);
  // }
}


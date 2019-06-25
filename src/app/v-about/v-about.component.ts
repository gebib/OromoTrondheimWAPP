import { Component, OnInit } from '@angular/core';
import { NgxGalleryAnimation, NgxGalleryImage, NgxGalleryOptions } from 'ngx-gallery';

@Component({
  selector: 'app-v-about',
  templateUrl: './v-about.component.html',
  styleUrls: ['./v-about.component.css']
})
export class VAboutComponent implements OnInit {
  galleryOptions: NgxGalleryOptions[];
  galleryImages: NgxGalleryImage[];
  constructor() { }

  test() {
    console.log('Munaa ka jedhu tuxxe!!');
  }

  ngOnInit() {
    // tslint:disable-next-line:max-line-length
    this.galleryOptions = [
      {
        // image: false, for only thumbnails.///////////
        width: '100%',
        height: '100%',
        thumbnailsColumns: 4,
        imageAnimation: NgxGalleryAnimation.Slide
      },
      {
        breakpoint: 400,
        preview: false
      }
    ];
    this.galleryImages = [{
      small: 'assets/img/p1.jpg',
      medium: 'assets/img/p1.jpg',
      big: 'assets/img/p1.jpg',
    },
    {
      small: 'assets/img/p2.jpg',
      medium: 'assets/img/p2.jpg',
      big: 'assets/img/p2.jpg',
    },

    ];
  }

}

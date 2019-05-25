import {BrowserModule} from '@angular/platform-browser';
import {NgModule, NO_ERRORS_SCHEMA} from '@angular/core';
import {MDBBootstrapModule} from 'angular-bootstrap-md';

import {AngularFireModule} from 'angularfire2';
import {AngularFireDatabaseModule} from 'angularfire2/database';
import {environment} from '../environments/environment';


import {AppRoutingModule} from './app-routing.module';

import {AppComponent} from './app.component';
import {VHomeComponent} from './v-home/v-home.component';

import {VAboutComponent} from './v-about/v-about.component';
import {IArticleComponent} from './i-articleview/i-article.component';

import {INfEditComponent} from './i-nf-edit/i-nf-edit.component';

import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {FbServiceClassService} from './serviceclasses/fb-service-class.service';
import {AngularFireAuth} from 'angularfire2/auth';
import {CookieService} from 'ngx-cookie-service';
import {TruncatePipesModule} from 'angular-truncate-pipes';

import {AngularFontAwesomeModule} from 'angular-font-awesome';
import {NgxEditorModule} from 'ngx-editor';
import {TooltipModule} from 'ngx-bootstrap/tooltip';

import {HttpModule} from '@angular/http';
import {HttpClientModule} from '@angular/common/http';


import {AngularFirestoreModule} from 'angularfire2/firestore';
import {AngularFireStorageModule} from 'angularfire2/storage';

import {NgxGalleryModule} from 'ngx-gallery';
import {CommentsComponent} from './comments/comments.component';

// import ngx-translate and the http loader
import {TranslateLoader, TranslateModule} from '@ngx-translate/core';
import {TranslateHttpLoader} from '@ngx-translate/http-loader';
import {HttpClient} from '@angular/common/http';

import { SweetAlert2Module } from '@sweetalert2/ngx-sweetalert2';
import { PageNotFoundComponent } from './page-not-found/page-not-found.component';

@NgModule({
  declarations: [
    AppComponent,
    VHomeComponent,

    VAboutComponent,
    IArticleComponent,

    INfEditComponent,
    CommentsComponent,
    PageNotFoundComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    AngularFireModule.initializeApp(environment.firebase),
    AngularFireDatabaseModule,
    MDBBootstrapModule.forRoot(),
    NgbModule.forRoot(),
    ReactiveFormsModule,
    FormsModule,
    TruncatePipesModule,
    AngularFontAwesomeModule,
    NgxEditorModule,
    TooltipModule.forRoot(),
    HttpModule,
    HttpClientModule,
    AngularFirestoreModule,
    AngularFireStorageModule,
    NgxGalleryModule,

    // configure the imports
    HttpClientModule,
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpClient]
      }
    }),
    SweetAlert2Module.forRoot({
      buttonsStyling: false,
      customClass: 'modal-content',
      confirmButtonClass: 'btn btn-primary',
      cancelButtonClass: 'btn'
  })
  ],
  schemas: [
    NO_ERRORS_SCHEMA
  ],
  providers: [
    FbServiceClassService,
    AngularFireAuth,
    CookieService,
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
// required for AOT compilation
export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http);
}

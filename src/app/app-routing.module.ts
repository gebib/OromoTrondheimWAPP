import {NgModule} from '@angular/core';
import {Routes, RouterModule} from '@angular/router';
import {IArticleComponent} from './i-articleview/i-article.component';

import {INfEditComponent} from './i-nf-edit/i-nf-edit.component';
import {VAboutComponent} from './v-about/v-about.component';

import {VHomeComponent} from './v-home/v-home.component';
import {PageNotFoundComponent} from './page-not-found/page-not-found.component';

// the invisible components are link based routed!
const routes: Routes = [
  // // if nothing at all
  {path: '', component: VHomeComponent},
  {path: 'home', component: VHomeComponent},
  {path: 'about', component: VAboutComponent},
  // // will have every article rendered using its index as ID
  {path: 'articleedit', component: INfEditComponent},
  // // dynamic article from db
  {path: 'article/:id', component: IArticleComponent},
  // any unknown link: component also just redirect to home.
  {path: '**', component: PageNotFoundComponent},
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}

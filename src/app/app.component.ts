import {Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {Router} from '@angular/router';
import {CookieService} from 'ngx-cookie-service';

import {FbServiceClassService} from './serviceclasses/fb-service-class.service';
import {UsersModelClass} from './serviceclasses/users-model-class';
import {TranslateService} from '@ngx-translate/core';

import {_} from '@biesbjerg/ngx-translate-extract/dist/utils/utils';




@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent implements OnInit {

  // live updatables indicators
  indicateEmailDontMatch = '';
  indicatePasswordDontMatch = '';
  loginSpinnerColor = 'text-white';
  registerSpinnerColor = 'text-white';
  enBgColor = '';
  noBgColor = '';
  orBgColor = '';
  infoModalMessage;
  registerErrorIndicatorCode = 0;
  alertColor;
  showMail = false;
  showNews = false;
  hideLogOutButton = true;
  hideLogInButton = false;
  cookieValue = 'UNKNOWN';


  // A property for submitted form
  loginForm: FormGroup;
  registerForm: FormGroup;
  post: any;
  usersList: any;

  @ViewChild('hDismissLoginModal') closeLoginButton: ElementRef;
  @ViewChild('hDismissRegisterModal') closeRegisterButton: ElementRef;
  @ViewChild('hShowInfoModal') showInfoButton: ElementRef; // those have not been implemented!

  /*
  - password retrival
  - confirmation email
  - contact us messaging
  - comment reply notification email sending
  - text wrap if text has no space in home && article text wont wrap
  - images have no unique id! might cause errors on deleting article
  - avatar
  - auto delete articles if > x ?
  */

  constructor( // dep injections
    private formBuilder: FormBuilder,
    private dbServiceClass: FbServiceClassService,
    private cookieService: CookieService,
    private routeTo: Router,
    private translate: TranslateService,
  ) {
    this.loginForm = formBuilder.group({
      'loginEmail': [null, Validators.compose([Validators.email, Validators.required])], // custom validationcan be added if needed!
      'loginPassword': [null, Validators.compose([Validators.required, Validators.minLength(6)])]
    });
    this.registerForm = formBuilder.group({
      'registerName': [null, Validators.required],
      'registerEmail': [null, Validators.compose([Validators.email, Validators.required])], // custom validationcan be added if needed!
      'registerReemail': [null, Validators.compose([Validators.email, Validators.required])],
      'registerPassword': [null, Validators.compose([Validators.required, Validators.minLength(6)])],
      'registerRePassword': [null, Validators.compose([Validators.required, Validators.minLength(6)])]
    });
    this.translate.setDefaultLang('no'); // set default language to Norwegian
    this.changeLanguageTo('no');
  }

  ngOnInit(): void {
    if (this.cookieService.check('IHOOcookie')) {
      this.cookieValue = this.cookieService.get('IHOOcookie');
      if (this.cookieValue === 'true') { // admin is signed in
        this.showMail = true;
        this.showNews = true;
        this.hideLogOutButton = false;
        this.hideLogInButton = true;
      } else if (this.cookieValue === 'false') { // user is signed in
        this.showMail = false;
        this.showNews = false;
        this.hideLogOutButton = false;
        this.hideLogInButton = true;
      }
    } else {
      this.cookieService.deleteAll();
      // this.logOut();
    }
  }



  // crude functions
  createNewUser(post) {
    const doMailConfirmMatch = (post.registerEmail === post.registerReemail);
    const doPassConfirmMatch = (post.registerPassword === post.registerRePassword);
    if (doMailConfirmMatch && doPassConfirmMatch) {
      this.showOrHideRegisterSpinner(true);
      const userModelClass = new UsersModelClass();
      userModelClass.name = post.registerName;
      userModelClass.photo = 'linkNone';
      userModelClass.verified = false;
      userModelClass.isManager = false;
      userModelClass.dateregistered = this.currentDate();
      userModelClass.dateLastSeen = this.currentDate();
      this.dbServiceClass.registerUser(userModelClass, post.registerEmail, post.registerPassword)
        .then(() => {
          // success
          this.showOrHideRegisterSpinner(false);
          this.closeRegisterModal();
          this.infoModalMessage = _('home.modal_reg_success');
          this.alertColor = 'alert-success';
          this.showInfoModal();
        }).catch(error => {
          // failure
          this.infoModalMessage = error;
          this.alertColor = 'alert-danger';
          this.showInfoModal();
        });
    } else { // confirmation field failure error indicator
      if (!doMailConfirmMatch) {
        this.infoModalMessage = _('home.modal_reg_email_match_error');
        this.registerErrorIndicatorCode = 1;
        this.alertColor = 'alert-danger';
        this.showInfoModal();
      } else {
        this.infoModalMessage = _('home.modal_reg_pass_match_error');
        this.registerErrorIndicatorCode = 2;
        this.alertColor = 'alert-danger';
        this.showInfoModal();
      }
    }
  }

  getListOfUsers() {
    // Use snapshotChanges().map() to store the key
    this.dbServiceClass.getListOfUsersNodes().snapshotChanges().map(changes => {
      changes.map(c => ({key: c.payload.key, ...c.payload.val()})); // should return nothing here return what?
    }).subscribe(users => {
      this.usersList = users;
      // console.log(this.usersList[0]); // works returns the entire user one stuffs.. [0].name = userNameInDb!
      // console.log(this.usersList[1]);
    });
  }

  // functional methods
  retrievePassword() {
    alert('retrieve password!!');
  }

  // indicate error
  errorIndicator(fieldToIndicate) {
    const timerId = setInterval(() => {
      if (fieldToIndicate === 1) {
        (this.indicateEmailDontMatch === '') ? this.indicateEmailDontMatch = 'bg-danger' : this.indicateEmailDontMatch = '';
      } else {
        (this.indicatePasswordDontMatch === '') ? this.indicatePasswordDontMatch = 'bg-danger' : this.indicatePasswordDontMatch = '';
      }
    }, 100); // repeat with the interval of 2 seconds
    setTimeout(() => {
      clearInterval(timerId);
    }, 1000); // after 2 seconds stop
    this.indicatePasswordDontMatch = '';
    this.indicateEmailDontMatch = '';
  }

  showOrHideLogInSpinner(show: boolean) {
    (show) ? this.loginSpinnerColor = 'text-muted' : this.loginSpinnerColor = 'text-white';
  }
  showOrHideRegisterSpinner(show: boolean) {
    (show) ? this.registerSpinnerColor = 'text-muted' : this.registerSpinnerColor = 'text-white';
  }
  infoModalClosed() { // called from error infomodal closing
    this.infoModalMessage = '';
    if (this.registerErrorIndicatorCode === 1) {
      this.errorIndicator(1);
    } else if (this.registerErrorIndicatorCode === 2) {
      this.errorIndicator(2);
    }
    this.registerErrorIndicatorCode = 0;
    this.infoModalMessage = '';
    this.showOrHideLogInSpinner(false);
    this.showOrHideRegisterSpinner(false);
  }
  closeLoginModal() {
    this.closeLoginButton.nativeElement.click();
  }

  closeRegisterModal() {
    this.closeRegisterButton.nativeElement.click();
  }

  showInfoModal() {
    this.showInfoButton.nativeElement.click();
  }

  // called from the login modal button
  logIn(post) {
    this.showOrHideLogInSpinner(true); // start spinner
    this.dbServiceClass.emailLogin(post.loginEmail, post.loginPassword).then((user) => {
      const nodeData = this.dbServiceClass.isLoggedInUserManager();
      nodeData.snapshotChanges().subscribe(action => {
        const isUserManager = action.payload.val().isManager;
        if (isUserManager) { // manager!
          this.showMail = true;
          this.showNews = true;
          this.hideLogOutButton = false;
          this.hideLogInButton = true;
          this.closeLoginModal();
          this.cookieService.set('IHOOcookie', 'true');
        } else if (!isUserManager) { // user
          this.showMail = false;
          this.showNews = false;
          this.hideLogOutButton = false;
          this.hideLogInButton = true;
          this.closeLoginModal();
          this.cookieService.set('IHOOcookie', 'false');
        }
        this.showOrHideLogInSpinner(false); // end spinner
        this.routeTo.navigate(['../home']);
      });
    }).catch(error => {
      this.showOrHideLogInSpinner(false);
      this.alertColor = 'alert-danger';
      this.infoModalMessage = _('home.modal_message_login_failure');
      this.showInfoModal(); // on closing it wil reset infoModalMessage!
    });
  }

  // called from log out button nav, reset values to default!
  logOut() {
    this.showMail = false;
    this.showNews = false;
    this.hideLogOutButton = true;
    this.hideLogInButton = false;
    this.cookieService.deleteAll();
    this.dbServiceClass.logOut();
    this.cookieService.deleteAll();
    this.routeTo.navigate(['../home']);
  }

  // create current date string!
  currentDate() {
    const today = new Date();
    const dd = today.getDate();
    const mm = today.getMonth() + 1; // January is 0!
    const yyyy = today.getFullYear();
    return dd + '.' + mm + '.' + yyyy;
  }

  // toggle language change.
  changeLanguageTo = (what: string) => {
    this.translate.use(what);
    if (what === 'en') {
      this.enBgColor = 'bg-info';
      this.noBgColor = '';
      this.orBgColor = '';
    }
    if (what === 'no') {
      this.enBgColor = '';
      this.noBgColor = 'bg-info';
      this.orBgColor = '';
    }
    if (what === 'or') {
      this.enBgColor = '';
      this.noBgColor = '';
      this.orBgColor = 'bg-info';
    }
  }
}

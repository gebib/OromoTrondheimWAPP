export class UsersModelClass {
    $key: string; // to store returned key>?
    name: string;
    photo: string;
    verified: boolean;
    isManager: boolean;
    dateregistered: string;
    dateLastSeen: string;

    constructor() { }

    get getName() {
        return this.name;
    }
    set setName(name) {
      this.name = name;
    }

    get getPhoto() {
        return this.photo;
    }
    set setPhoto(photoURL) {
      this.photo = photoURL;
    }

    get getVerified() {
        return this.verified;
    }
    set setVerified(verified) {
      this.verified = verified;
    }

    get getIsManager() {
        return this.isManager;
    }
    set setIsManager(isManager) {
      this.isManager = isManager;
    }

    get getDataRegistered() {
        return this.dateregistered;
    }
    set setDateRegistered(dateregistered) {
      this.dateregistered = dateregistered;
    }

    get getDataLastSeen() {
        return this.dateLastSeen;
    }
    set setDateLastSeen(dateLastSeen) {
      this.dateLastSeen = dateLastSeen;
    }
}

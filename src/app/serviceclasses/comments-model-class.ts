export class CommentsModelClass {
    $key: string;
    commenterName: string;
    isAdmin: boolean;
    likes: string;
    date: any[]; // posted x a go timer. m,h,fullDate
    commentText: string;
    parentCommentKey: string;
    isAreply: boolean;
    at: string; // used only when reply occur

    constructor(
        commenterName: string,
        isAdmin: boolean,
        likes: string,
        date: any[],
        commentText: string,
        parentCommentKey: string,
        isAreply: boolean, at: string) {
        this.commenterName = commenterName;
        this.isAdmin = isAdmin;
        this.likes = likes;
        this.date = date;
        this.commentText = commentText;
        this.parentCommentKey = parentCommentKey;
        this.isAreply = isAreply;
        this.at = at;
    }
}

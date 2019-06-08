import { CommentsModelClass } from './comments-model-class';

export class ArticleModelClass {
    $key: string;
    progress: number;

    articleTitle: string;
    articleText: string;
    articleImagesURLs: Array<string> = [];
    articleImagesNames: Array<string> = [];
    dateCreatedAt: any[];
    aAuthor: string;
    comments: CommentsModelClass[] = [];
    nrOfComments: number;

    constructor(articleTitle: string, articleText: string, articleImagesURLs: Array<string>, nrOfComments: number) {
        this.articleTitle = articleTitle;
        this.articleText = articleText;
        this.articleImagesURLs = articleImagesURLs;
        this.nrOfComments = nrOfComments;
    }
}

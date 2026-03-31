// types/upload.ts
export interface UploadForm {
  title:       string;
  description: string;
  keywords:    string;
  customer:    string;
  categoryId:  string;
}

export interface UploadedFile {
  name:     string;
  size:     number;
  type:     string;
  preview?: string;
}
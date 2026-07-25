export interface ApiErrorResponse {
  statusCode: number;
  error: string;
  message: string;
  timestamp: string;
}

export interface CommonMessageResponse {
  message: string;
}

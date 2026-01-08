import { ApiResponse } from './api-response.model';

export type Announcement = {
  NotificationId?: string;
  Title: string;
  Body: string;
  NotificationStatus?: string;
  NotificationType?: string;
  IsEnabled?: boolean;
  StartDate?: string;
  EndDate?: string;
  CreatedBy?: string;
  CreatedTs?: string;
  UpdateTs?: string;
  UpdatedBy?: string;
};

export type NotificationRequest = {
  active: boolean;
};

export type AnnouncementsResponse = ApiResponse<Announcement[]>;

export enum Navigation {
  prev,
  next,
}

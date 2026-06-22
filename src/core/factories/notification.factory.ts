import { INotificationProvider } from "../contracts/notification.contract";
import { NotificationType } from "../enums/notificationType.enum";
import { EmailNotifier } from "../../adapters/notifications/EmailNotifier.adapter";

export class NotificationFactory {
  static create(type: NotificationType): INotificationProvider {
    switch (type) {
      case NotificationType.EMAIL:
        return new EmailNotifier();
      default:
        throw new Error(`Unsupported notification type: ${type}`);
    }
  }
}
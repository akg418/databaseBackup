import { INotificationProvider } from "../../core/contracts/notification.contract";
import { NotImplementedException } from "../../core/exceptions/notImplemented.exception";

export class EmailNotifier
implements INotificationProvider {

    send(to: string, message: string): Promise<void> {
        throw new NotImplementedException("send email");
    }
}
import { ReturnsetModel } from "./returnset-model";

export interface ResponseModel<T> {
    returnset: ReturnsetModel[],
    dataset: T
}

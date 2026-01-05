import Joi from "joi";
import { categories } from "./constants";

export type ErrorStatusType = Error & {
	status?: number;
};

export type ValidationResultType<T> = { error?: Joi.ValidationError; value: T };

export type categoryType = (typeof categories)[number];

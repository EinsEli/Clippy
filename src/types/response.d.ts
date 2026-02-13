/*
 * Common types
 */
export type BaseResponse<ResponseCode extends string, Data = undefined> = {
	code: ResponseCode;
	message: string;
	data?: Data;
};

export type CommonCodes =
	| "SUCCESS"
	| "NO_SESSION"
	| "NOT_FOUND"
	| "SERVER_ERROR"
	| "PERMISSION_DENIED"
	| "ALREADY_EXISTS"
	| "AUTHENTICATION_FAILED"
	| "INVALID_ARGUMENTS";

/*
 * Form-related types
 */
export type FormResponse<Data = undefined> = BaseResponse<CommonCodes, Data>;

export class NotFoundError extends Error {
	constructor(message: string = "Not found") {
		super(message);
		this.name = "NotFoundError";
	}
}

export class InternalServerError extends Error {
	constructor(message: string = "Internal server error") {
		super(message);
		this.name = "InternalServerError";
	}
}

export class NoSessionError extends Error {
	constructor(message: string = "No session found") {
		super(message);
		this.name = "NoSessionError";
	}
}

export class PermissionDeniedError extends Error {
	constructor(message: string = "Permission denied") {
		super(message);
		this.name = "PermissionDeniedError";
	}
}

export class AlreadyExistsError extends Error {
	constructor(message: string = "Already exists") {
		super(message);
		this.name = "AlreadyExistsError";
	}
}

export class InvalidArgumentsError extends Error {
	constructor(message: string = "Invalid arguments") {
		super(message);
		this.name = "InvalidArgumentsError";
	}
}

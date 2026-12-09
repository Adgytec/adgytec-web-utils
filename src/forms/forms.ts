import type * as z from "zod";
import type { FlattenedErrors } from "./flatten";

/**
 * Converts a Zod validation error into a flat map of dotted field paths to normalized issues.
 *
 * Normalizes `too_small` and `too_big` issues for `string` (`string_too_short`, `string_too_long`)
 * and `date` (`date_too_small` with `Date` `minimum`, `date_too_big` with `Date` `maximum`) origins.
 *
 * @param error - The `ZodError` returned from schema validation.
 * @returns A `FlattenedErrors` record keyed by dotted field paths.
 */
function flattenZodError(error: z.ZodError): FlattenedErrors {
    const errors: FlattenedErrors = {};

    for (const issue of error.issues) {
        const path = issue.path.join(".");

        if (!(path in errors)) {
            errors[path] = [];
        }
        const fieldErrors = errors[path];

        switch (issue.code) {
            case "too_small":
                if (issue.origin === "date") {
                    fieldErrors.push({
                        ...issue,
                        origin: "date",
                        code: "date_too_small",
                        minimum: new Date(Number(issue.minimum)),
                    });
                } else if (issue.origin === "string") {
                    fieldErrors.push({
                        ...issue,
                        origin: "string",
                        code: "string_too_short",
                    });
                } else {
                    fieldErrors.push(issue);
                }
                break;

            case "too_big":
                if (issue.origin === "date") {
                    fieldErrors.push({
                        ...issue,
                        origin: "date",
                        code: "date_too_big",
                        maximum: new Date(Number(issue.maximum)),
                    });
                } else if (issue.origin === "string") {
                    fieldErrors.push({
                        ...issue,
                        origin: "string",
                        code: "string_too_long",
                    });
                } else {
                    fieldErrors.push(issue);
                }
                break;

            default:
                fieldErrors.push(issue);
        }
    }

    return errors;
}

/**
 * Validation result returned when form values pass schema validation.
 */
interface FormValidateSuccessResult<T> {
    success: true;
    data: T;
}

/**
 * Validation result returned when form values fail schema validation.
 */
interface FormValidateFailureResult {
    success: false;
    errors: FlattenedErrors;
}

/**
 * Discriminated union representing the outcome of form validation.
 */
type FormValidateResult<T> =
    | FormValidateSuccessResult<T>
    | FormValidateFailureResult;

/**
 * Function signature for extracting, parsing, and validating `FormData` values.
 */
export type ValidateAndGetFormDataValues = <T extends z.ZodType>(
    formData: FormData,
    schema: T
) => FormValidateResult<z.infer<T>>;

/**
 * Extracts entries from a `FormData` instance and validates them against a Zod schema.
 * Returns either `{ success: true, data }` or `{ success: false, errors }` with flattened field errors.
 *
 * @param formData - The `FormData` instance whose entries are extracted and validated.
 * @param schema - The Zod schema against which form values are validated.
 * @returns Object indicating success with typed data, or failure with flattened field errors.
 */
export const validateAndGetFormDataValues: ValidateAndGetFormDataValues = (
    formData,
    schema
) => {
    const valueObject = Object.fromEntries(formData);
    const result = schema.safeParse(valueObject);
    if (result.success) {
        return {
            success: true,
            data: result.data,
        };
    }

    return {
        success: false,
        errors: flattenZodError(result.error),
    };
};

/**
 * Function signature for extracting, parsing, and validating HTMLFormElement data.
 */
export type ValidateAndGetFormValues = <T extends z.ZodType>(
    formElement: HTMLFormElement,
    schema: T
) => FormValidateResult<z.infer<T>>;

/**
 * Extracts input values from an HTMLFormElement and validates them against a Zod schema.
 * Returns either `{ success: true, data }` or `{ success: false, errors }` with flattened field errors.
 *
 * @param formElement - The HTMLFormElement whose fields are extracted.
 * @param schema - The Zod schema against which form values are validated.
 * @returns Object indicating success with typed data, or failure with flattened field errors.
 */
export const validateAndGetFormValues: ValidateAndGetFormValues = (
    formElement,
    schema
) => {
    const formData = new FormData(formElement);
    return validateAndGetFormDataValues(formData, schema);
};

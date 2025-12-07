import {
  PipeTransform,
  Injectable,
  ArgumentMetadata,
  BadRequestException,
  Type,
} from '@nestjs/common';
import { validate, ValidationError } from 'class-validator';
import { plainToClass } from 'class-transformer';

@Injectable()
export class ValidationPipe implements PipeTransform<unknown> {
  private enableTransform: boolean = true;

  constructor(options?: {
    whitelist?: boolean;
    forbidNonWhitelisted?: boolean;
    transform?: boolean;
  }) {
    if (options) {
      this.enableTransform = options.transform ?? true;
    }
  }

  async transform(
    value: unknown,
    { metatype }: ArgumentMetadata,
  ): Promise<unknown> {
    if (!metatype || !this.toValidate(metatype)) {
      return value;
    }

    const object = plainToClass(metatype, value as object);
    const errors = await validate(object);

    if (errors.length > 0) {
      throw new BadRequestException({
        message: 'Validation failed',
        errors: this.formatErrors(errors),
      });
    }

    return object;
  }

  private formatErrors(errors: ValidationError[]): Record<string, string[]> {
    const formattedErrors: Record<string, string[]> = {};

    for (const error of errors) {
      const fieldName = error.property;
      const constraints = error.constraints || {};

      // Collect all constraint messages for this field
      const fieldErrors = Object.values(constraints);

      // Handle nested validation errors (e.g., nested objects, arrays)
      if (error.children && error.children.length > 0) {
        const nestedErrors = this.formatErrors(error.children);

        // Prefix nested errors with parent field name
        for (const [nestedField, nestedMessages] of Object.entries(
          nestedErrors,
        )) {
          const fullFieldName = `${fieldName}.${nestedField}`;
          formattedErrors[fullFieldName] = nestedMessages;
        }
      }

      // Add direct validation errors for this field
      if (fieldErrors.length > 0) {
        formattedErrors[fieldName] = fieldErrors;
      }
    }

    return formattedErrors;
  }

  private toValidate(metatype: Type<unknown>): boolean {
    const types: Type<unknown>[] = [String, Boolean, Number, Array, Object];
    return !types.includes(metatype);
  }
}

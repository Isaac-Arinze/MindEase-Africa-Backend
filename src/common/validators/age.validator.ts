import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';

export function IsMinAge(
  minAge: number,
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isMinAge',
      target: object.constructor,
      propertyName: propertyName,
      constraints: [minAge],
      options: validationOptions,
      validator: {
        validate(value: unknown, args: ValidationArguments) {
          const [minAgeConstraint] = args.constraints;
          if (!value) return false;

          const stringValue =
            typeof value === 'string' || typeof value === 'number'
              ? String(value)
              : value instanceof Date
                ? value.toISOString()
                : '';

          if (!stringValue) return false;

          const birthDate = new Date(stringValue);
          const today = new Date();

          // Check if date is valid
          if (isNaN(birthDate.getTime())) return false;

          // Check if date is not in the future
          if (birthDate > today) return false;

          // Calculate age
          let age = today.getFullYear() - birthDate.getFullYear();
          const monthDiff = today.getMonth() - birthDate.getMonth();

          if (
            monthDiff < 0 ||
            (monthDiff === 0 && today.getDate() < birthDate.getDate())
          ) {
            age--;
          }

          return age >= minAgeConstraint;
        },
        defaultMessage(args: ValidationArguments) {
          const [minAgeConstraint] = args.constraints;
          return `You must be at least ${minAgeConstraint} years old`;
        },
      },
    });
  };
}

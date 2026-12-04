export const NEW_PASSWORD_MIN_LENGTH = 8;

export function isValidNewPassword(value: unknown): value is string {
    if (typeof value !== 'string')
        return false;
    if (value.length < NEW_PASSWORD_MIN_LENGTH)
        return false;
    if (!/[A-Za-z]/.test(value))
        return false;
    if (!/[0-9]/.test(value))
        return false;
    return true;
}
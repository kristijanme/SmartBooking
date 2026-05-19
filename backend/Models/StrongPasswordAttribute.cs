using System.ComponentModel.DataAnnotations;
using System.Text.RegularExpressions;

namespace SmartBooking.API.Models;

[AttributeUsage(AttributeTargets.Property | AttributeTargets.Field, AllowMultiple = false)]
public sealed class StrongPasswordAttribute : ValidationAttribute
{
    public StrongPasswordAttribute()
    {
        ErrorMessage = "Password must be at least 8 characters and contain an uppercase letter, lowercase letter, number, and special character.";
    }

    protected override ValidationResult? IsValid(object? value, ValidationContext validationContext)
    {
        var password = value as string;

        if (string.IsNullOrEmpty(password))
        {
            // Let [Required] handle nulls
            return ValidationResult.Success;
        }

        var errors = new List<string>();

        if (password.Length < 8)
            errors.Add("at least 8 characters");

        if (!Regex.IsMatch(password, @"[A-Z]"))
            errors.Add("an uppercase letter");

        if (!Regex.IsMatch(password, @"[a-z]"))
            errors.Add("a lowercase letter");

        if (!Regex.IsMatch(password, @"[0-9]"))
            errors.Add("a number");

        if (!Regex.IsMatch(password, @"[!@#$%^&*()\-_=+\[\]{};:'"",.<>?/\\|`~]"))
            errors.Add("a special character");

        if (errors.Count == 0)
            return ValidationResult.Success;

        return new ValidationResult(
            $"Password must contain: {string.Join(", ", errors)}.",
            new[] { validationContext.MemberName! });
    }
}

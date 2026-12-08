namespace LUNE_API.Domain.Time;

public static class TimeZoneHelper
{
    public const string DefaultTimeZoneId = "Asia/Tbilisi";

    public static bool IsValid(string timeZoneId)
        => TimeZoneInfo.TryFindSystemTimeZoneById(timeZoneId, out var zone) && zone.HasIanaId;

    public static DateTime ToLocal(DateTimeOffset moment, string timeZoneId)
        => TimeZoneInfo.ConvertTime(moment, Find(timeZoneId)).DateTime;

    public static DateOnly ToLocalDate(DateTimeOffset moment, string timeZoneId)
        => DateOnly.FromDateTime(ToLocal(moment, timeZoneId));

    public static DateTimeOffset ToUtc(DateOnly date, TimeOnly time, string timeZoneId)
    {
        var local = date.ToDateTime(time);
        var offset = Find(timeZoneId).GetUtcOffset(local);

        return new DateTimeOffset(local, offset).ToUniversalTime();
    }

    private static TimeZoneInfo Find(string timeZoneId) => TimeZoneInfo.FindSystemTimeZoneById(timeZoneId);
}

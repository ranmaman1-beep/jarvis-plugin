# ג׳ארוויס ל־Claude

פלאגין שהופך את Claude לג׳ארוויס, בעברית: מראה HUD, אישיות, מרכז שליטה, וצוות (הסייר, המפעיל, היועץ, developer ו־writer).

## התקנה (פעם אחת)
באפליקציית Claude, בלשונית Code:
1. לוחצים **+** ליד תיבת ההודעה, ואז **Plugins**.
2. **Add marketplace**, וכותבים: `ranmaman1-beep/jarvis-plugin`
3. **Add plugin**, ובוחרים `jarvis-look`.

או בטרמינל:
```
claude plugin marketplace add ranmaman1-beep/jarvis-plugin
claude plugin install jarvis-look@jarvis --scope user
```

## הכנה לחשבון (פעם אחת)
בשיחה חדשה בלשונית Code:
```
/jarvis-look:setup
```
ג׳ארוויס מכין את קובץ ה־FAQ ושואל איך לפנות אליך.

## שימוש
- `/jarvis`: מרכז השליטה, על כל המסך בתוך הסשן. Esc חוזר לשיחה. מוצג בו: היומן של היום, שלוש פעולות להיום, מה נעשה בסשנים האחרונים, ומיילים חדשים.
- **רענון** במרכז השליטה, או `/jarvis-look:mission` לסבב הבוקר המלא.

## מה צריך לחבר
- **יומן:** Google Calendar מחובר ל־Claude.
- **מיילים:** Gmail, דרך `/mcp`. בלי חיבור, מרכז השליטה כותב שהוא לא מחובר, ולא ממציא.

שום דבר לא נשלח, לא מתפרסם ולא מוציא כסף בלי אישור מפורש של אותו פריט.

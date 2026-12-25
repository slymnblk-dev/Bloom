"""Fidelity tests: the built app vs the approved prototype boards.

Renders each prototype board and the matching app screen in the same browser,
at the same size (390 x 844, iPhone 15), with the same fonts, motion off.
Then compares pixels and visible text. Fails if a screen drifts too far.

Usage: python3 fidelity/run.py [case-name ...]
Env:   PROTO_DIR (default /home/claude/canvas/project), MAX_DIFF (default 3.0 %)
"""
import json, os, sys, threading, glob, re
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, 'dist')
PROTO = os.environ.get('PROTO_DIR', '/home/claude/canvas/project')
OUT = os.path.join(ROOT, 'fidelity', 'out')
MAX_DIFF = float(os.environ.get('MAX_DIFF', '3.0'))
FONTS = {os.path.basename(p): p for p in glob.glob(os.path.join(ROOT, 'node_modules/@expo-google-fonts/*/*/*.ttf'))}

# Approved differences: areas where the app is intentionally different from the mockup.
# (x, y, w, h, reason)
FERTILE_FIX = (16, 378, 180, 46, 'Mockup missed the next fertile window (28-30 Dec); the app shows it correctly')
WEEK_DOTS = (16, 194, 358, 14, 'Week dots show each day\'s real phase; the mockup used one color for all 7')
DATE_STRIP = (0, 212, 390, 100, 'Date strip opens on the newest days so today is always reachable (mockup hid the last 2 weeks)')
DISCREET = (60, 230, 314, 60, 'Reminder text stays discreet on the lock screen (no "period"), as decided in the build plan')
PATTERN_BARS = (16, 278, 358, 82, 'Chart is drawn from her real diary logs (the board used sample numbers)')
PRODUCT_INSIGHT = (0, 560, 390, 284, 'Product insight ("Gel moisturizer seemed to help") needs routine logs over weeks; it appears once there is data')
DARK_DECO = (200, 0, 190, 205, 'Dark board kept the light pink circle by mistake; the app uses the dark version')
LIFE_ROW = (0, 395, 390, 449, 'New "Life stage" row in Profile (gap 5): rows below move down by one row')
INSIGHT_NUMBERS = [(0, 110, 390, 734, 'Insights show her real numbers and cycles (2 so far in the demo; the board showed 6 sample cycles)')]
ALLOW = {'profile': [LIFE_ROW], 'profile-dark': [LIFE_ROW], 'profile-delete': [LIFE_ROW], 'profile-delete-dark': [LIFE_ROW], 'insights': INSIGHT_NUMBERS, 'insights-dark': INSIGHT_NUMBERS, 'skin-pattern': [PATTERN_BARS, PRODUCT_INSIGHT], 'skin-dark': [DARK_DECO], 'food-dark': [DARK_DECO], 'reminders': [DISCREET], 'reminders-dark': [DISCREET], 'calendar': [FERTILE_FIX], 'calendar-dark': [FERTILE_FIX], 'setup': [DATE_STRIP], 'setup-dark': [DATE_STRIP],
         **{k: [WEEK_DOTS] for k in ('today-luteal', 'today-period', 'today-follicular', 'today-ovulation', 'today-focus', 'today-dark')}}

# name, prototype board, app path, clicks done on both sides (by visible text)
CASES = [
    # Today = the approved G design: one area at a time (5th item: taps done in the app only).
    ('g-cycle', 'G2Cycle.dc.html', '/?demo=luteal', []),
    ('g-skin', 'G2Skin.dc.html', '/?demo=luteal', [], ['Skin']),
    ('g-move', 'G2Move.dc.html', '/?demo=luteal', [], ['Move']),
    ('g-eat', 'G2Eat.dc.html', '/?demo=luteal', [], ['Eat', 'label:Dark chocolate + almonds']),
    ('g-habits', 'G2Habits.dc.html', '/?demo=luteal', [], ['Habits']),
    ('g-todos', 'G2Todos.dc.html', '/?demo=luteal', [], ['To-dos']),
    ('calendar', 'Calendar.dc.html', '/calendar?demo=luteal', []),
    ('log', 'LogPeriod.dc.html', '/log?demo=luteal', []),
    ('log-saved', 'LogPeriod.dc.html', '/log?demo=luteal', ['Save']),
    ('splash', 'SplashA.dc.html', '/?demo=luteal&splash=hold', []),
    ('g-dark', 'G2Dark.dc.html', '/?demo=luteal&theme=dark', [], ['Skin']),
    ('calendar-dark', 'CalendarDark.dc.html', '/calendar?theme=dark', []),
    ('log-dark', 'LogPeriodDark.dc.html', '/log?theme=dark', []),
    # Onboarding (fresh user). 5th item: taps done in the app only, to reach the board's state.
    ('welcome', 'Welcome.dc.html', '/welcome?fresh=1', []),
    ('goals', 'Goals.dc.html', '/goals?fresh=1', [], ['label:Energy', 'label:Skin']),
    ('avatar', 'Avatar.dc.html', '/avatar?fresh=1', []),
    ('body', 'Body.dc.html', '/body?fresh=1', []),
    ('setup', 'Setup.dc.html', '/setup?fresh=1&now=2026-11-20', [], ['label:Tue 17 Nov']),
    ('privacy', 'Privacy.dc.html', '/privacy?fresh=1', []),
    ('policy', 'Policy.dc.html', '/policy?fresh=1', []),
    ('paywall', 'Paywall.dc.html', '/paywall?fresh=1', []),
    ('welcome-dark', 'WelcomeDark.dc.html', '/welcome?fresh=1&theme=dark', []),
    ('goals-dark', 'GoalsDark.dc.html', '/goals?fresh=1&theme=dark', [], ['label:Energy', 'label:Skin']),
    ('setup-dark', 'SetupDark.dc.html', '/setup?fresh=1&now=2026-11-20&theme=dark', [], ['label:Tue 17 Nov']),
    ('privacy-dark', 'PrivacyDark.dc.html', '/privacy?fresh=1&theme=dark', []),
    ('paywall-dark', 'PaywallDark.dc.html', '/paywall?fresh=1&theme=dark', []),
    ('profile', 'Profile.dc.html', '/profile?demo=luteal', []),
    ('profile-delete', 'ProfileDelete.dc.html', '/profile?demo=luteal', [], ['label:Delete all my data']),
    ('reminders', 'Reminders.dc.html', '/reminders?demo=luteal', []),
    ('export', 'Export.dc.html', '/export?demo=luteal', []),
    ('profile-dark', 'ProfileDark.dc.html', '/profile?demo=luteal&theme=dark', []),
    ('reminders-dark', 'RemindersDark.dc.html', '/reminders?demo=luteal&theme=dark', []),
    ('profile-delete-dark', 'ProfileDeleteDark.dc.html', '/profile?demo=luteal&theme=dark', [], ['label:Delete all my data']),
    ('skin-diary', 'SkinDiary.dc.html', '/skin-diary?demo=luteal', []),
    ('skin-diary-saved', 'SkinDiary.dc.html', '/skin-diary?demo=luteal', ['Save']),
    ('skin-pattern', 'SkinPattern.dc.html', '/skin-pattern?demo=luteal', []),
    ('shelf', 'Shelf.dc.html', '/shelf?demo=luteal', []),
    ('avatar-edit', 'AvatarEdit.dc.html', '/avatar-edit?demo=luteal', []),
    ('skin-diary-dark', 'SkinDiaryDark.dc.html', '/skin-diary?demo=luteal&theme=dark', []),
    ('shelf-dark', 'ShelfDark.dc.html', '/shelf?demo=luteal&theme=dark', []),
    ('spaces', 'Spaces.dc.html', '/spaces?demo=luteal', []),
    ('habits', 'Habits.dc.html', '/habits?demo=luteal', []),
    ('todos', 'Todos.dc.html', '/todos?demo=luteal', []),
    ('spaces-dark', 'SpacesDark.dc.html', '/spaces?demo=luteal&theme=dark', []),
    ('habits-dark', 'HabitsDark.dc.html', '/habits?demo=luteal&theme=dark', []),
    ('todos-dark', 'TodosDark.dc.html', '/todos?demo=luteal&theme=dark', []),
    ('workouts', 'Move.dc.html', '/workouts?demo=luteal', []),
    ('player', 'Player.dc.html', '/player?demo=luteal', ['!clock']),
    ('food', 'Eat.dc.html', '/food?demo=luteal', []),
    ('insights', 'Insights.dc.html', '/insights?demo=luteal', []),
    ('insights-empty', 'InsightsEmpty.dc.html', '/insights?demo=luteal&cycles=1', []),
    ('workouts-dark', 'MoveDark.dc.html', '/workouts?demo=luteal&theme=dark', []),
    ('food-dark', 'EatDark.dc.html', '/food?demo=luteal&theme=dark', []),
    ('insights-dark', 'InsightsDark.dc.html', '/insights?demo=luteal&theme=dark', []),
]


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def translate_path(self, path):
        path = path.split('?')[0]
        if path == '/__ref.html':
            return os.path.join(ROOT, 'fidelity', 'ref.html')
        if path.startswith('/__proto/'):
            return os.path.join(PROTO, os.path.basename(path))
        if path.startswith('/__fonts/'):
            return FONTS.get(os.path.basename(path), '/nonexistent')
        f = os.path.join(DIST, path.lstrip('/'))
        return f if os.path.isfile(f) else os.path.join(DIST, 'index.html')  # SPA fallback


def lines(page):
    txt = page.evaluate('document.body.innerText')
    return [re.sub(r'\s+', ' ', l).strip() for l in txt.split('\n') if l.strip()]


def click(page, c):
    if c.startswith('label:'):
        page.get_by_label(c[6:], exact=True).first.click()
    else:
        page.get_by_text(c, exact=True).first.click()
    page.wait_for_timeout(500)


def shoot(page, url, clicks, ready_js, path):
    if '!clock' in clicks:  # freeze timers (workout player) so both sides show 3:00
        page.clock.install(); clicks = [c for c in clicks if c != '!clock']
    page.goto(url)
    page.wait_for_function(ready_js, timeout=20000)
    page.wait_for_timeout(500)
    for c in clicks:
        click(page, c)
    page.mouse.move(0, 0)
    page.screenshot(path=path)
    return lines(page)


def compare(a_path, b_path, out_path, allow=()):
    a = np.asarray(Image.open(a_path).convert('RGB')).astype(int)
    b = np.asarray(Image.open(b_path).convert('RGB')).astype(int)
    h, w = min(a.shape[0], b.shape[0]), min(a.shape[1], b.shape[1])
    a, b = a[:h, :w], b[:h, :w]
    mask = np.abs(a - b).max(axis=2) > 40
    for x, y, w2, h2, _ in allow:
        mask[y:y + h2, x:x + w2] = False
    pct = 100.0 * mask.mean()
    heat = (b * 0.35 + 165).astype(np.uint8)
    heat[mask] = [224, 40, 90]
    gap = np.full((h, 12, 3), 255, np.uint8)
    Image.fromarray(np.concatenate([a.astype(np.uint8), gap, b.astype(np.uint8), gap, heat], axis=1)).save(out_path)
    return pct


# UX flows: tap through the app like a user and check each step.
def flows(page, base):
    out = []
    def step(name, fn):
        try:
            fn(); out.append((name, True, ''))
        except Exception as e:
            out.append((name, False, ' | '.join(str(e).split('\n')[:12])[:900]))
    def see(text):
        page.locator(f'text={text} >> visible=true').first.wait_for(state='visible', timeout=5000)
    def go(path):
        page.goto(base + path); page.wait_for_function("document.fonts.status === 'loaded' && document.body.innerText.length > 10"); page.wait_for_timeout(300)

    def mood():
        go('/log?demo=luteal'); see('Mood & energy'); page.get_by_label('Good', exact=True).click(); tap('High energy')
        assert page.get_by_label('Good', exact=True).get_attribute('aria-checked') == 'true', 'Good should be picked'
        page.get_by_text('Save', exact=True).click(); see('Saved for today.')
    def log_period():
        go('/?demo=luteal'); page.get_by_label('Log today', exact=True).click(); see('Period started'); tap('Period started')
        page.get_by_text('Save', exact=True).click(); see('Day 1 starts today.')
        page.get_by_text('Back to today', exact=True).click(); see('CYCLE DAY 1'); see('Day 1 of 5 · rest is productive')
    def no_period():
        go('/log?demo=follicular'); see('No period'); page.get_by_text('Save', exact=True).click(); see('Saved for today.')
    def close_log():
        go('/log?demo=luteal'); page.get_by_label('Close', exact=True).click(); see('Hello,')
    def tabs():
        go('/?demo=luteal'); page.get_by_label('Calendar', exact=True).click(); see('Note')
        page.get_by_label('Next month', exact=True).click(); see('January')
        page.get_by_label('Previous month', exact=True).click(); page.get_by_label('Previous month', exact=True).click(); see('November')
        page.get_by_label('Today', exact=True).click(); see('Hello,')
    def calendar_days():
        go('/calendar?demo=luteal'); page.get_by_label('December 12', exact=True).click(); see('Sat, 12'); see('Coming up')
        assert not page.get_by_label('Note').is_editable(), 'future day should not take notes'
        page.get_by_label('December 8', exact=True).click(); see('Tue, 8'); see('Luteal · day 22')
        page.get_by_label('Note').fill('Slept badly'); page.get_by_label('December 9', exact=True).click(); see('today')
        page.get_by_label('December 8', exact=True).click()
        assert page.get_by_label('Note').input_value() == 'Slept badly', 'note should stay on its day'
    def three_tabs():
        go('/?demo=luteal')
        labels = page.evaluate("[...document.querySelectorAll('[role=tab]')].filter(e => e.offsetParent !== null).map(e => e.getAttribute('aria-label')).filter(Boolean)")
        assert labels == ['Today', 'Calendar', 'Insights'], labels
        page.get_by_label('Insights', exact=True).click(); see('Avg cycle'); page.get_by_label('Log today', exact=True).click(); see('Period started')
    def tap(t):
        page.locator(f'text="{t}" >> visible=true').first.click(); page.wait_for_timeout(250)
    def onboarding():
        go('/?fresh=1'); see('Your body,'); tap('Get started'); see('What would you like')
        page.get_by_label('Skin', exact=True).click(); page.get_by_label('Fitness', exact=True).click(); see('2 selected'); tap('Continue')
        see('Make it'); tap('Curly'); tap('Continue'); see('Which fits you'); tap('Continue')
        see('When did your last'); page.get_by_label('Sun 6 Dec', exact=True).click(); see('Sun, 6 Dec'); tap('Continue')
        see('Your data stays'); tap('I agree, let’s start'); see('Glow with your'); tap('Start 7-day free trial')
        see('CYCLE DAY 4'); see('Your first')
        areas = page.evaluate("[...document.querySelectorAll('[role=tab]')].filter(e => e.offsetParent !== null && !e.getAttribute('aria-label')).map(e => e.innerText.trim())")
        assert areas[:3] == ['Cycle', 'Skin', 'Move'], areas
    def goals_required():
        go('/goals?fresh=1'); see('Pick at least one')
        assert page.get_by_role('button', name='Continue').is_disabled(), 'Continue should wait for a goal'
    def skip():
        go('/welcome?fresh=1'); tap('Skip'); see('Log your period to see predictions')
    def saved_after_reload():
        page.goto(base + '/'); page.evaluate('localStorage.clear()'); go('/'); see('Your body,'); tap('Skip')
        page.get_by_label('Great', exact=True).click() if page.get_by_label('Great', exact=True).count() else None
        go('/'); see('Hello'); assert 'Your body,' not in page.evaluate('document.body.innerText'), 'onboarding came back after reload'
    def damaged_data():
        page.goto(base + '/'); page.evaluate("localStorage.clear(); localStorage.setItem('bloom.state', '{bad')"); go('/'); see('Your body,')
        keys = page.evaluate('Object.keys(localStorage)'); assert any(k.startswith('bloom.state.corrupt') for k in keys), 'damaged data was not kept aside'
    def delete_all():
        go('/profile?demo=luteal'); page.get_by_label('Delete all my data', exact=True).click(); see('Delete everything')
        b = page.get_by_label('Press and hold to delete', exact=True); box = b.bounding_box()
        page.mouse.move(box['x'] + 50, box['y'] + 20); page.mouse.down(); page.wait_for_timeout(600); page.mouse.up()
        assert page.get_by_text('All', exact=False).filter(has_text='cleared').count() == 0, 'a short press must not delete'
        page.mouse.move(box['x'] + 50, box['y'] + 20); page.mouse.down(); page.wait_for_timeout(2100); page.mouse.up()
        see('cleared.'); tap('Start fresh'); see('Your body,')
    def name_and_theme():
        go('/profile?demo=luteal'); f = page.get_by_label('Your name'); f.fill('Suly')
        tap('Dark'); bg = page.evaluate("getComputedStyle(document.querySelector('[data-testid]') || document.body).backgroundColor")
        page.get_by_label('Back to today', exact=True).click(); see('Suly')
    def cycle_length():
        go('/profile?demo=luteal'); page.get_by_label('Cycle length, 28 days', exact=True).click(); see('learned from your logs'); user('/profile', [9]); page.get_by_label('Cycle length, 28 days', exact=True).click(); page.get_by_label('More', exact=True).click(); see('29 days')
    def small_phone():
        page.set_viewport_size({'width': 375, 'height': 667})
        try:
            onboarding()
            go('/log?demo=luteal'); b = page.get_by_text('Save', exact=True).bounding_box()
            assert b and b['y'] + b['height'] <= 667, 'Save button off screen'
            page.get_by_text('Sensitive', exact=True).scroll_into_view_if_needed()
            s_box = page.get_by_text('Sensitive', exact=True).bounding_box(); b = page.get_by_text('Save', exact=True).bounding_box()
            assert s_box['y'] + s_box['height'] < b['y'] - 10, 'last chip hidden behind Save'
        finally:
            page.set_viewport_size({'width': 390, 'height': 844})
    def diary():
        go('/skin-diary?demo=luteal'); page.get_by_label('Glowing', exact=True).click(); page.get_by_label('Forehead', exact=True).click(); see('Forehead, Chin')
        tap('Save'); see('logged'); tap('See your pattern'); see('You often break out')
    def gone(text):
        page.locator(f'text="{text}" >> visible=true').first.wait_for(state='hidden', timeout=5000)
    def habit_edit():
        go('/?demo=luteal'); page.locator('[role=tab] >> text="Habits" >> visible=true').first.click(); tap('Add or edit habits')
        page.get_by_label('Edit Journal', exact=True).click(); see('Edit')
        f = page.get_by_label('Habit name', exact=True); f.fill('Evening journal'); tap('Save'); see('Evening journal')
        page.get_by_label('Edit Evening journal', exact=True).click(); tap('Move up'); tap('Save')
        order = page.evaluate("[...document.querySelectorAll('[role=button]')].map(e => e.getAttribute('aria-label')).filter(l => l && l.startsWith('Edit '))")
        assert order.index('Edit Evening journal') < order.index('Edit Stretch 5 min'), order
        page.get_by_label('Edit Evening journal', exact=True).click(); tap('Delete habit'); see('deleted'); gone('Evening journal')
        page.get_by_label('Undo', exact=True).click(); see('Evening journal')
    def glass_back():
        go('/habits?demo=luteal'); page.get_by_label('Edit Drink water', exact=True).click()
        before = page.get_by_label('Less today', exact=True); before.click(); tap('Save')
        page.get_by_label('Edit Drink water', exact=True).click(); see('Daily goal')
    def todo_edit():
        go('/todos?demo=luteal'); page.get_by_label('Edit Call mom', exact=True).click(); see('Energy it needs')
        tap('High'); tap('Next week'); tap('Save'); gone('Call mom')
        tap('Upcoming'); see('Call mom'); see('Mon')
        page.get_by_label('Edit Call mom', exact=True).click(); tap('Delete task'); see('Task deleted'); gone('Call mom')
        page.get_by_label('Undo', exact=True).click(); see('Call mom')
    def todo_done_clear():
        go('/todos?demo=luteal'); page.get_by_label('Call mom', exact=True).click(); see('Call mom')
        tap('Done'); see('Reply to emails'); tap('Clear done tasks'); see('tasks cleared'); see('Nothing here.')
        page.get_by_label('Undo', exact=True).click(); see('Reply to emails')
    def shelf_edit():
        go('/shelf?demo=luteal'); page.get_by_label('Edit Niacinamide serum', exact=True).click(); see('Remove from shelf')
        page.get_by_label('Product name', exact=True).fill('Niacinamide 10%'); tap('Save'); see('Niacinamide 10%')
        page.get_by_label('Edit Niacinamide 10%', exact=True).click(); tap('Remove from shelf'); see('removed'); gone('Niacinamide 10%')
        page.get_by_label('Undo', exact=True).click(); see('Niacinamide 10%')
    def past_habit():
        go('/calendar?demo=luteal'); page.get_by_label('December 8', exact=True).click(); see('That day')
        page.get_by_label('Habits, 5 of 5 done', exact=True).click(); see('Editing Tue, 8 December'); see('that day')
        page.get_by_label('Journal', exact=True).click(); see('4 of 5')
        page.get_by_label('Back to calendar', exact=True).click(); see('Tue, 8'); page.get_by_label('Habits, 4 of 5 done', exact=True).wait_for(timeout=5000)
        page.get_by_label('Today', exact=True).click(); see('Hello,'); go('/habits?demo=luteal')
        assert page.locator('text=Editing >> visible=true').count() == 0, 'today must not show the past-day banner'
    def own_activity():
        go('/?demo=luteal'); tap('Move'); tap('Log your own activity'); see('What did you do?')
        tap('Run'); page.get_by_label('More minutes', exact=True).click(); tap('Add activity'); see('35 min logged today')
        tap('Log your own activity'); page.get_by_label('Remove Run', exact=True).click(); see('Activity removed')
        page.get_by_label('Undo', exact=True).click(); see('35 min logged today')
        go('/calendar?demo=luteal'); page.get_by_label('Move, Nothing yet', exact=True).click(); tap('Yoga'); tap('Add activity')
        page.get_by_label('Move, 30 min', exact=True).wait_for(timeout=5000)
    def past_food_skin():
        go('/calendar?demo=luteal'); page.get_by_label('December 8', exact=True).click()
        page.get_by_label('Food, 0 of 3 tried', exact=True).click(); see('Editing Tue, 8 December')
        page.locator('[role=checkbox] >> visible=true').first.click(); tap('Done'); see('Tue, 8'); page.get_by_label('Food, 1 of 3 tried', exact=True).wait_for(timeout=5000)
        page.locator('[aria-label^="Skin, "] >> visible=true').first.click(); see('that day?'); page.get_by_label('Glowing', exact=True).click(); tap('Save'); see('logged')
        tap('Back to calendar'); see('Tue, 8'); page.get_by_label('Skin, Logged', exact=True).wait_for(timeout=5000)
    def language_pick():
        go('/profile?demo=luteal'); page.locator('[aria-label^="Language, "]').first.click(); see('Same as your phone')
        page.get_by_label('Deutsch', exact=True).click(); see('Sprache')
        page.locator('[aria-label$=", Deutsch"]').first.click(); page.get_by_label('English', exact=True).click(); see('Language')
    def reminder_time():
        go('/reminders?demo=luteal'); page.get_by_label('Workout of the day time, 08:00', exact=True).click(); see('Reminder')
        page.get_by_label('Less hour', exact=True).click(); tap(':30'); tap('Save · 07:30')
        page.get_by_label('Workout of the day time, 07:30', exact=True).wait_for(timeout=5000)
    # ---- QA round, Dec 2026: real (saved) data, not the demo ----
    def user(path='/', starts=(), **extra):
        import datetime, json as js
        day = lambda n: (datetime.date.today() - datetime.timedelta(days=n)).isoformat()
        d = dict(onboarded=True, name='Anna', lang='en', firstDay=False, spaces=dict(work=True, food=True, skin=True, mood=True, habit=True, todo=True, ins=False),
                 cycle=dict(periodStarts=[day(n) for n in starts], periodEnds=[], settings=dict(cycleLength=28, periodLength=5)), **extra)
        page.goto(base + '/'); page.evaluate("d => { localStorage.clear(); localStorage.setItem('bloom.state', d); }", js.dumps(dict(v=1, data=d))); go(path)
    saved = lambda: page.evaluate("JSON.parse(localStorage.getItem('bloom.state')).data")
    area = lambda name: (page.locator(f'[role=tab] >> text="{name}" >> visible=true').first.click(), page.wait_for_timeout(300))
    def mood_keeps_period():
        user('/log', [1]); see('On my period'); page.get_by_label('Good', exact=True).click(); tap('Save'); see('Saved for today.')
        assert saved()['cycle']['periodEnds'] == [], 'a mood log must not end the period'
        assert 'flow' not in list(saved()['logs'].values())[0], 'no flow may be made up'
        tap('Back to today'); see('Day 2 of 5')
    def long_period():
        user('/log', [5]); tap('On my period'); tap('Save'); tap('Back to today'); see('CYCLE DAY 6'); see('Day 6 of 6')
        assert len(saved()['cycle']['periodStarts']) == 1, 'day 6 is still the same period'
    def pregnant_tips():
        user('/', [14], lifeStage=3); area('Move'); see('Easy walk'); see('Ask your doctor or midwife')
        assert page.locator('text=HIIT >> visible=true').count() == 0, 'no HIIT when pregnant'
        area('Eat'); see('Balanced plate'); area('Skin'); see('Calm & simple')
    def back_after_onboarding():
        page.goto(base + '/'); page.evaluate('localStorage.clear()'); go('/'); tap('Get started'); page.get_by_label('Skin', exact=True).click()
        for _ in range(4): tap('Continue')
        tap('I agree, let’s start'); tap('Start 7-day free trial'); see('Hello'); page.go_back(); page.wait_for_timeout(600)
        assert 'Your data stays' not in page.evaluate('document.body.innerText'), 'Back must not reopen onboarding'
    def one_today_after_workout():
        go('/?demo=luteal'); area('Move'); tap('Start')
        for _ in range(5): page.get_by_label('Next move', exact=True).click(); page.wait_for_timeout(80)
        see('Beautifully'); tap('Back to today'); see('25 min logged today')
        n = page.evaluate("[...document.querySelectorAll('*')].filter(e => [...e.childNodes].some(c => c.nodeType === 3 && c.textContent === 'Hello, ')).length")
        assert n == 1, f'{n} copies of Today are open'
    def undo_tick():
        go('/?demo=luteal'); area('To-dos'); page.get_by_label('Call mom', exact=True).click(); see('Task done'); gone('Call mom')
        page.get_by_label('Undo', exact=True).click(); see('Call mom')
    def diary_needs_input():
        user('/skin-diary', [9]); b = page.get_by_role('button', name='Save', exact=True)
        assert b.is_disabled(), 'an empty diary day must not be saved'
        page.get_by_label('Good', exact=True).click(); assert b.is_enabled()
        tap('Save'); see('1 day'); see('Log 13 more days')
    def long_words():
        user('/', [9], todos=[dict(id='t900', t='Donaudampfschifffahrtsgesellschaftskapitänsmütze', e='Low', done=False)]); page.evaluate("0")
        area('To-dos'); wide = page.evaluate("[...document.querySelectorAll('*')].some(e => e.children.length === 0 && e.offsetParent && e.innerText && e.innerText.includes('Donau') && e.getBoundingClientRect().right > innerWidth)")
        assert not wide, 'long words must wrap'
    def german_words():
        go('/?demo=luteal&lang=de'); see('ZYKLUSTAG 23')
        labels = page.evaluate("[...document.querySelectorAll('[role=link][aria-label]')].map(e => e.getAttribute('aria-label')).join('|')")
        assert 'Nächste Periode: 15. Dez.' in labels, labels
    def no_empty_switches():
        go('/privacy?fresh=1'); see('Kept on your phone'); assert page.locator('text=/backup/i >> visible=true').count() == 0, 'no backup promise before backup exists'
        go('/skin-pattern?demo=luteal'); see('Oily skin starts'); assert page.locator('text=/anonymously/i >> visible=true').count() == 0, 'no sharing switch before sharing exists'
        go('/policy?fresh=1'); see('Nothing is uploaded'); assert page.locator('text=/backup/i >> visible=true').count() == 0
    def screen_stays_on():
        page.add_init_script("""window.__wake = 0; Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { window.__wake++; return { release: async () => { window.__wake--; }, addEventListener() {}, removeEventListener() {} }; } } });""")
        wake = lambda n, why: page.wait_for_function(f'window.__wake === {n}', timeout=4000)
        go('/player?demo=luteal'); wake(1, 'on while playing')
        page.get_by_label('Pause', exact=True).click(); wake(0, 'may sleep when paused')
        page.get_by_label('Resume', exact=True).click(); wake(1, 'on again')
        for _ in range(5): page.get_by_label('Next move', exact=True).click(); page.wait_for_timeout(80)
        see('Beautifully'); wake(0, 'may sleep when done')
    def steps():
        go('/?demo=luteal'); tap('Skin'); see('Your pattern'); see('My shelf'); page.get_by_label('Skin diary, Logged today', exact=True).click(); see('How’s your skin')
    def shelf():
        go('/shelf?demo=luteal'); tap('Add product'); page.get_by_label('Product name').fill('Vitamin C serum'); tap('Add to shelf'); see('Vitamin C serum')
        tap('Night'); assert page.locator('text="SPF 50 fluid" >> visible=true').count() == 0, 'SPF (AM) should hide at Night'
    def pattern_empty():
        go('/skin-pattern?fresh=1'); see('Log your period first'); user('/skin-pattern', [9]); see('Log 14 more days to see your pattern')
    def spaces_toggle():
        go('/spaces?demo=luteal'); page.get_by_label('Skin', exact=True).click(); see('6 spaces on')
        page.locator('[aria-label="Back"] >> visible=true').first.click(); page.wait_for_timeout(600); see('Hello')
        areas = page.evaluate("[...document.querySelectorAll('[role=tab]')].filter(e => e.offsetParent !== null).map(e => e.innerText.trim())")
        assert 'Skin' not in areas and 'Move' in areas, areas
    def area_switch():
        go('/?demo=luteal'); tap('Eat'); see('Pick'); tap('Banana + peanut butter'); see('1 / 3 tried')
        tap('Move'); see('Or try: Slow yoga flow'); tap('Cycle'); see('Luteal phase')
    def habit_today():
        go('/habits?demo=luteal'); page.get_by_label('Journal', exact=True).click(); see('4 of 5')
        page.get_by_label('Today', exact=True).click(); page.get_by_role('tab', name='Habits', exact=True).click(); see('4 of 5 done')
    def habit_grid():
        go('/?demo=luteal'); page.get_by_role('tab', name='Habits', exact=True).click(); see('3 of 5 done'); see('7 – 13 Dec')
        page.get_by_label('Journal, Wednesday 9 December', exact=True).click(); see('4 of 5 done')
        see('6-day streak'); page.get_by_label('Journal, Monday 7 December', exact=True).click(); see('2-day streak')
        assert page.get_by_label('Journal, Friday 11 December', exact=True).is_disabled(), 'future days are locked'
        page.get_by_role('tab', name='Month', exact=True).click(); see('December')
        page.get_by_label('Journal, Tuesday 1 December', exact=True).wait_for(timeout=5000)
        page.get_by_label('Edit habits', exact=True).click(); see('Gentle mode')
    def todo_add():
        go('/todos?demo=luteal'); page.get_by_label('New task').fill('Buy flowers'); page.get_by_label('Add task', exact=True).click(); see('Buy flowers')
        page.get_by_label('Today', exact=True).click(); page.get_by_role('tab', name='To-dos', exact=True).click(); see('4 left')
    def workout():
        go('/workouts?demo=luteal'); assert page.get_by_role('tab').count() == 0 or page.locator('[role=tab] >> visible=true').count() == 0, 'bar should hide here'
        page.get_by_label('Swap workout', exact=True).click(); see('Slow yoga flow'); page.get_by_label('Save workout', exact=True).click()
        tap('Start workout'); see('Seated breathing')
        for _ in range(5): page.get_by_label('Next move', exact=True).click(); page.wait_for_timeout(150)
        see('Beautifully'); see('20 calm minutes')
    def player_pause():
        page.clock.install(); go('/player?demo=luteal'); see('3:00'); page.clock.run_for(3000); see('2:57')
        page.get_by_label('Pause', exact=True).click(); page.clock.run_for(5000); see('2:57'); page.get_by_label('Resume', exact=True).click()
    def food():
        go('/food?demo=luteal'); page.get_by_label('Banana + peanut butter', exact=True).click(); see('1 / 3 tried'); tap('Done for today'); see('Hello,')
    def insights_flow():
        go('/insights?demo=luteal&cycles=1'); see('1 of 2'); go('/insights?demo=luteal'); see('Avg cycle'); see('follicular phase')
    def past_log():
        go('/calendar?demo=luteal'); page.get_by_label('December 1', exact=True).click(); page.get_by_label('Log December 1', exact=True).click(); see('Log 1 December'); tap('Period started')
        page.get_by_text('Save', exact=True).click(); see('Period start saved.'); page.get_by_text('Back', exact=True).click()
        page.get_by_label('December 3', exact=True).click(); see('Remove this period')
    def remove_period():
        go('/calendar?demo=luteal'); page.get_by_label('Previous month', exact=True).click(); page.get_by_label('November 17', exact=True).click()
        see('Remove this period'); tap('Remove this period'); see('Tap again to remove'); tap('Tap again to remove')
        page.wait_for_timeout(300); assert page.locator('text="Remove this period" >> visible=true').count() == 0, 'period should be gone'
        see('Period removed'); page.get_by_label('Undo', exact=True).click(); see('Remove this period')
    def stage_pregnant():
        go('/profile?demo=luteal'); tap('Life stage'); page.get_by_text('Pregnant', exact=True).first.click(); tap('Save'); see('Pregnant')
        page.get_by_label('Back to today', exact=True).first.click(); see('Predictions are paused')
    def irregular():
        go('/profile?demo=luteal'); tap('Irregular cycle'); page.get_by_label('Back to today', exact=True).first.click(); see('Period in about 6 days')
    only = os.environ.get('FLOWS')
    for name, fn in [('Log a past day from Calendar, then edit it', past_log), ('Remove a wrong period (two taps)', remove_period), ('Pregnant: predictions pause', stage_pregnant), ('Irregular cycle: "about" wording', irregular), ('Workout: swap, save, play to the end', workout), ('Player timer counts down and pauses', player_pause), ('Food: tick one, done', food),
                     ('Insights: empty until 2 cycles, then stats', insights_flow), ('Spaces: turn one off, its area leaves Today', spaces_toggle), ('Today: switch areas, tick a pick', area_switch),
                     ('Habit tick updates Today', habit_today), ('Habit grid: tick today + past day, future locked, month view', habit_grid), ('Add task -> Today shows it', todo_add), ('Skin diary: rate, tap zones, save, see pattern', diary), ('Skin tools open from Today', steps), ('Edit, reorder, delete + undo a habit', habit_edit), ('Take a glass back', glass_back), ('Edit task energy + day, delete + undo', todo_edit), ('Done tasks: clear + undo', todo_done_clear), ('Shelf: edit + remove + undo', shelf_edit), ('Past day: fix habits from Calendar', past_habit), ('Own activity: add, remove + undo, from Today and Calendar', own_activity), ('Past day: food + skin diary from Calendar', past_food_skin), ('Language: pick from a list', language_pick), ('Reminder time: pick hour and minutes', reminder_time), ('A mood log on day 2 keeps the period', mood_keeps_period), ('Period longer than usual stays one period', long_period), ('Pregnant: safe tips only', pregnant_tips), ('Back after onboarding does not reopen it', back_after_onboarding), ('One Today after a workout', one_today_after_workout), ('Undo a ticked task on Today', undo_tick), ('Skin diary needs an answer first', diary_needs_input), ('Long words wrap', long_words), ('German: cycle day and spoken labels', german_words), ('No switches that do nothing', no_empty_switches), ('Screen stays on during a workout', screen_stays_on), ('Shelf: add product, Night tab filters', shelf),
                     ('Pattern waits for enough logs', pattern_empty), ('Small phone (iPhone SE): onboarding works, nothing hidden behind Save', small_phone), ('Delete: short press does nothing, hold deletes, start fresh', delete_all), ('Edit name -> Today greets her', name_and_theme),
                     ('Change cycle length in Profile', cycle_length), ('Full onboarding -> Today with day 4, tip, chosen areas', onboarding), ('Goals need at least one pick', goals_required),
                     ('Skip onboarding -> Today without predictions', skip), ('Data survives a reload', saved_after_reload), ('Damaged data: app still opens, data kept aside', damaged_data),('Mood + high energy saved from the log', mood), ('Log period -> Today shows day 1', log_period), ('Smart default: No period mid-cycle', no_period),
                     ('Close log returns to Today', close_log), ('Bottom bar + month arrows', tabs), ('Calendar day select, future locked, notes per day', calendar_days),
                     ('Bottom bar: Today, Calendar, Insights + log button', three_tabs)]:
        if not only or any(w.strip().lower() in name.lower() for w in only.split(',')):
            step(name, fn)
    return out


def main():
    want = set(sys.argv[1:])
    cases = [c for c in CASES if not want or c[0] in want]
    os.makedirs(OUT, exist_ok=True)
    srv = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{port}'
    results = []
    with sync_playwright() as pw:
        br = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--font-render-hinting=none'])
        for case in cases:
            name, board, path, clicks = case[:4]
            app_clicks = case[4] if len(case) > 4 else []
            ctx = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, reduced_motion='reduce')
            page = ctx.new_page()
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)[:200]))
            ref_png, app_png = os.path.join(OUT, name + '.ref.png'), os.path.join(OUT, name + '.app.png')
            ref_lines = shoot(page, f'{base}/__ref.html?board={board}', clicks, "document.body.dataset.ready === '1'", ref_png)
            app_lines = shoot(page, base + path, app_clicks + clicks, "document.fonts.status === 'loaded' && document.body.innerText.length > 10", app_png)
            pct = compare(ref_png, app_png, os.path.join(OUT, name + '.png'), ALLOW.get(name, ()))
            missing = [l for l in ref_lines if l not in app_lines]
            extra = [l for l in app_lines if l not in ref_lines]
            ok = bool(pct <= MAX_DIFF) and not errors
            results.append({'approved_differences': [a[4] for a in ALLOW.get(name, ())], 'case': name, 'board': board, 'diff_pct': round(float(pct), 2), 'pass': ok, 'missing_text': missing, 'extra_text': extra, 'errors': errors})
            ctx.close()
        ctx = br.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
        flow_results = flows(ctx.new_page(), base) if (not want or os.environ.get('FLOWS')) else []
        ctx.close()
        br.close()
    srv.shutdown()
    json.dump(results, open(os.path.join(OUT, 'report.json'), 'w'), indent=2)
    for r in results:
        flag = 'PASS' if r['pass'] else 'FAIL'
        print(f"{flag}  {r['case']:<18} {r['diff_pct']:>5.2f}% pixels differ   text missing: {r['missing_text'][:4]}  extra: {r['extra_text'][:4]}  {r['errors'][:1]}")
    for name, ok, err in flow_results:
        print(f"{'PASS' if ok else 'FAIL'}  flow: {name}  {err}")
    json.dump({'screens': results, 'flows': [{'flow': n, 'pass': o, 'error': e} for n, o, e in flow_results]}, open(os.path.join(OUT, 'report.json'), 'w'), indent=2)
    sys.exit(0 if all(r['pass'] for r in results) and all(o for _, o, _ in flow_results) else 1)


if __name__ == '__main__':
    main()

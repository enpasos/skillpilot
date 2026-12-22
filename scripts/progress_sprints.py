# SPDX-License-Identifier: Apache-2.0
"""Sprint objectives and reviews from measured first-parent history. Dates belong to Berlin."""

import re
from collections import Counter
from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo

from progress_products import GROUPS, MONTHS, NAMES, german_list

BERLIN = ZoneInfo("Europe/Berlin")
DAY = timedelta(days=1)
# The owner set this one short opening sprint across a Sunday and a Monday.
KICKOFF = date(2026, 12, 12), date(2026, 12, 14)


def midnight(day):
    return datetime.combine(day, time.min, tzinfo=BERLIN).timestamp()


def validate(config):
    """Only dated decisions and targets can be entered. A result always comes from the history."""
    result = []
    block_kinds = set()
    for row in config["sprints"]:
        if {"since", "until", "plannedStart"} & row.keys():
            raise ValueError("Der tatsächliche Sprintwechsel wird aus den Messungen ermittelt.")
        confirmed = date.fromisoformat(row["confirmed"]) if row.get("confirmed") else None
        if "estimateDays" in row:
            # The preceding result sets the actual start. A forecast never closes a sprint.
            days = row["estimateDays"]
            if not confirmed or type(days) is not int or days < 1 or {"start", "end"} & row.keys():
                raise ValueError("Ein Sprint mit Schätzung braucht eine Bestätigung und eine positive Zahl von Tagen.")
            start, end = confirmed, confirmed + (days - 1) * DAY
        else:
            start, end = date.fromisoformat(row["start"]), date.fromisoformat(row["end"])
            kickoff = not result and (start, end) == KICKOFF
            if start > end or (not kickoff and start.isocalendar()[:2] != end.isocalendar()[:2]):
                raise ValueError("Ein Sprint muss innerhalb einer Woche von Montag bis Sonntag liegen.")
            if result and ("estimateDays" in result[-1] or start <= result[-1]["end"]):
                raise ValueError("Sprints müssen zeitlich geordnet sein und dürfen sich nicht überschneiden.")
        if confirmed and confirmed > end:
            raise ValueError("Die Bestätigung liegt nach dem Sprint.")
        if not isinstance(row.get("contribution"), str) or not row["contribution"].strip():
            raise ValueError("Jeder Sprint braucht einen Beitrag zum Produktziel.")
        if "decision" in row and not isinstance(row["decision"], str):
            raise ValueError("Die Entscheidung muss als Text vorliegen.")
        if not 1 <= len(row["goals"]) <= 5:
            raise ValueError("Ein Sprint braucht ein bis fünf Ziele.")
        # A successor may already run on the day it was confirmed.
        earliest = min(start, confirmed) if result and confirmed else start
        for goal in row["goals"]:
            if not isinstance(goal.get("acceptance"), str) or not goal["acceptance"].strip():
                raise ValueError("Jedes Ziel braucht ein Abnahmekriterium.")
            if (not goal.get("title", "").strip() or not goal.get("node")
                    or bool(goal.get("kind")) == bool(goal.get("group"))
                    or ("group" in goal and goal["group"] not in (*GROUPS, "flow"))
                    or goal.keys() - {"title", "node", "group", "kind", "target", "withdrawn", "note", "acceptance", "blocks"}):
                raise ValueError("Ein Ziel braucht einen Satz, einen Knoten und genau eine Zählung oder ein Teilprodukt.")
            if "blocks" in goal:
                ids = goal["blocks"]
                kind = goal.get("kind", "")
                if (not isinstance(ids, list) or not ids or not all(isinstance(k, str) and k.strip() for k in ids)
                        or len(set(ids)) != len(ids) or goal.get("target") != "alle"
                        or not isinstance(kind, str) or not kind.endswith("_blocks") or kind in block_kinds):
                    raise ValueError("Ein Bausteinziel braucht eine eigene Kennung und alle Bausteine genau einmal.")
                block_kinds.add(kind)
            value = goal.get("target")
            if value != "alle" and not (type(value) is int and value > 0):
                raise ValueError("Zielwert muss eine positive ganze Zahl oder „alle“ sein.")
            if goal.get("withdrawn"):
                withdrawn = date.fromisoformat(goal["withdrawn"])
                if withdrawn < earliest or ("estimateDays" not in row and withdrawn > end):
                    raise ValueError("Das Datum der Streichung muss im Sprint liegen.")
        result.append(dict(row, start=start, end=end, confirmed=confirmed))
    return result


def nodes(root):
    if root:
        yield root
        for child in root.get("children", []):
            yield from nodes(child)


def find(root, key):
    return next((node for node in nodes(root) if node["id"] == key), None)


def selected(root, goal):
    field = "kind" if goal.get("kind") else "group"
    scope = find(root, goal["node"])
    # An explicit acceptance check is selectable by its own name only. It never
    # changes a product group's ordinary rows, size, percentage or forecast.
    if field == "kind":
        checks = [check for child in nodes(scope) for check in child.get("checks", [])
                  if check["kind"] == goal["kind"]]
        if checks:
            return checks
    return [row for child in nodes(scope) for row in child.get("rows", [])
            if row.get(field) == goal[field]]


def pace(rows, days, today, remaining):
    """A common rate shared across terms is one rate. Do not extrapolate new dates."""
    rates, pending = {}, Counter()
    for row in rows:
        if row["open"] > 0:
            pending[row["kind"]] += row["open"]
            if row.get("pace"):
                rates[row["kind"]] = row["pace"]
    if not rates:
        return ("noch nicht gemessen" if remaining else "kein Rest"), False
    # Compare each lane with its observed calendar pace, including pauses.
    ambitious = any((min(remaining, pending[k]) if len(pending) == 1 else pending[k]) > days * rate["late"]
                    for k, rate in rates.items())
    if rates.keys() != pending.keys():
        return "nur für einen Teil gemessen", ambitious
    speed = sum(rate["early"] for rate in rates.values())
    text = (f"{speed:.0f}" if speed >= 1 else f"{speed:.1f}".replace(".", ",")) + " je Arbeitstag"
    last = max(rate["last"] for rate in rates.values())
    if last and date.fromisoformat(last) < today - 6 * DAY:
        text += " · zuletzt am " + date.fromisoformat(last).strftime("%d.%m.")
    return text, ambitious


def remaining(rows, target):
    if not rows:
        return None
    if target == "alle":
        return sum(row["open"] for row in rows)
    return max(0, target - sum(row["done"] for row in rows))


def shared_pace(goals, latest, days):
    """Compare disjoint commitments of one kind against their one measured pace."""
    workloads = {}
    seen = set()
    for goal in goals:
        if goal.get("withdrawn"):
            continue
        rows = selected(latest, goal)
        need = remaining(rows, goal["target"])
        if not need:
            continue
        # A numeric target spanning several kinds does not prescribe how to divide the work.
        if goal["target"] != "alle" and len({row["kind"] for row in rows}) > 1:
            continue
        work = Counter()
        for row in rows:
            rate = row.get("pace")
            if row["open"] and rate and id(row) not in seen:
                key = row["kind"], tuple(sorted(rate.items()))
                work[key] += row["open"]
                seen.add(id(row))
        for key, amount in work.items():
            workloads.setdefault(key, []).append(min(need, amount))

    notices = []
    for (kind, rate), amounts in workloads.items():
        capacity = dict(rate)["late"] * days
        if len(amounts) < 2 or sum(amounts) <= capacity:
            continue
        period = "in einer Woche" if days == 7 else f"in {days} Tagen" if days > 1 else "an einem Tag"
        estimate = f"rund {capacity:.0f}" if capacity >= 1 else "weniger als 1"
        notices.append(f"Zusammen {sum(amounts)} {NAMES.get(kind, 'Punkte')}. "
                       f"Mit bisherigen Pausen wären {period} {estimate} zu erwarten.")
    return notices


def measure(goal, baseline, latest, prior_week, day, days, today, closed, confirmed, elapsed):
    earlier, rows = selected(baseline, goal), selected(latest, goal)
    start = sum(r["done"] for r in earlier) if earlier else None
    current = sum(r["done"] for r in rows) if rows else None
    total = sum(r["total"] for r in rows) if rows else None
    target = total if goal["target"] == "alle" else goal["target"]
    rest = remaining(rows, goal["target"])
    withdrawn = goal.get("withdrawn")
    if withdrawn and date.fromisoformat(withdrawn) > today:
        withdrawn = None
    status = None
    if confirmed and not withdrawn and day > 0:
        if rest == 0:
            status = "erreicht"
        elif closed:
            status = "nicht erreicht"
        elif start is not None and current is not None:
            status = "im Plan" if current >= start + (target - start) * elapsed else "hinter dem Plan"
    text, ambitious = pace(rows, days, today, rest) if rows and not closed else ("", False)
    done7 = None
    if rows and not closed:
        if all("week" in row for row in rows):
            done7 = sum(row["week"] for row in rows)
        elif prior_week:
            # Dossier criteria and explicit checks are measured independently of the course forecast.
            prior = selected(prior_week, goal)
            if prior:
                done7 = current - sum(row["done"] for row in prior)
    return {**goal, "kind": goal.get("kind", goal.get("group")), "withdrawn": withdrawn,
            **({"criteria": rows[0]["criteria"]} if len(rows) == 1 and "criteria" in rows[0] else {}),
            "checkLabel": rows[0]["label"] if rows and rows[0].get("group") == "proof" else None,
            "note": goal.get("note", ""), "start": start, "current": current, "total": total,
            "startTotal": sum(r["total"] for r in earlier) if earlier else None,
            "open": rest, "done7": done7,
            "progress": (min(99, 100 * current / target) if rest else 100) if rows else None,
            "pace": text, "ambitious": ambitious, "status": status}


def product_names(root):
    """Keep enough context to tell identically named products in different subjects apart."""
    labels = {node["id"]: node["label"] for node in nodes(root)}
    result = {}
    for key, label in labels.items():
        parts = key.split(".")
        subject = ".".join(parts[:2])
        if len(parts) >= 3 and subject in ("1.1", "1.2", "1.3", "1.4"):
            scope = parts[2] if subject in ("1.1", "1.2") else labels.get(".".join(parts[:3]), parts[2])
            result[key] = ("Physik " if subject in ("1.1", "1.3") else "Mathematik ") + scope
        elif len(parts) >= 3 and parts[0] in ("3", "4"):
            result[key] = " · ".join([labels[subject], labels[".".join(parts[:3])]])
        else:
            result[key] = label
    return result


def changes(root):
    """Use the same direction of movement as forecast, including counters of open work."""
    values, labels = {}, product_names(root)
    for node in nodes(root):
        for row in (*node.get("rows", []), *node.get("checks", [])):
            key = node["id"], row["kind"], row.get("group")
            amount = -row["open"] if row.get("byOpen") else row["done"]
            done, total, *_ = values.get(key, (0, 0))
            values[key] = (amount + done, total + row["total"], labels[node["id"]], row.get("label"))
    return values


def delivery(commit, before, after, targets):
    title = re.sub(r"^Merge pull request #\d+ from \S+\s*", "", commit["title"])
    title = re.sub(r"\(?(?:(?:PR|Pull request)\s*#?\d+|#\d+)\)?", "", title, flags=re.I)
    title = (title.strip(" \n\t·:–-") or "Lieferung ohne Titel").splitlines()[0]
    link = f"https://github.com/enpasos/skillpilot/commit/{commit['sha']}" if commit.get("sha") else None
    if before is None:
        return {"title": title, "url": link, "effect": "kein früherer Messwert", "forGoals": False}
    effects = []
    for key in before.keys() | after.keys():
        old, prior_total, *_ = before.get(key, (0, 0))
        new, total, *_ = after.get(key, (0, 0))
        if old == new and total == prior_total:
            continue
        _, _, where, label = after.get(key) or before[key]
        node_id, kind, group = key
        direct = new > old and any(node_id in ids and (goal.get("kind") == kind or (group and goal.get("group") == group))
                                   for ids, goal in targets)
        name = label or NAMES.get(kind, where)
        if new == old:
            effect = f"Umfang in {where} {total-prior_total:+d}"
        elif group == "proof":
            effect = f"{where} · {name} {new-old:+d}"
        else:
            effect = f"{new-old} {name} in {where}"
        effects.append((direct, abs(new-old), effect))
    effects.sort(reverse=True)
    label = " · ".join(item[2] for item in effects[:2]) or "kein Knoten bewegt"
    if len(effects) > 2:
        label += f" · {len(effects)-2} weitere Änderungen"
    return {"title": title, "url": link, "effect": label, "forGoals": any(item[0] for item in effects)}


def deliveries(history, baseline, start, stop, goals):
    result = []
    previous = changes(baseline) if baseline else None
    for commit in history:
        if not start <= commit["time"] < stop:
            continue
        root = commit["root"]
        current = changes(root)
        if commit["merge"]:
            targets = [({child["id"] for child in nodes(find(root, goal["node"]))}, goal) for goal in goals
                       if not goal.get("withdrawn") or commit["time"] < midnight(date.fromisoformat(goal["withdrawn"]))]
            result.append(delivery(commit, previous, current, targets))
        previous = current
    return result


def snapshot(history, before):
    return next((item["root"] for item in reversed(history) if item["time"] < before), None)


def first_completion(current, history, today):
    """Stop at the first successful main snapshot, even if it arrives after the estimate."""
    start = max(current.get("since", midnight(current["start"])), midnight(current["confirmed"]))
    end = midnight((today if "estimateDays" in current else current["end"]) + DAY)
    # The baseline can already meet the goals. A dated withdrawal can also
    # complete a sprint without a new commit. Include each Git second just once.
    checkpoints = {(start, start): snapshot(history, start)}
    for goal in current["goals"]:
        if goal.get("withdrawn"):
            withdrawn = date.fromisoformat(goal["withdrawn"])
            if withdrawn <= today and midnight(withdrawn) >= start:
                when = midnight(withdrawn)
                checkpoints[when, when] = snapshot(history, when)
    for point in history:
        when = point["time"]
        if start <= when < end:
            checkpoints[when, when + 1] = point["root"]
    for (when, stop), root in sorted(checkpoints.items()):
        day = datetime.fromtimestamp(when, BERLIN).date()
        active = [g for g in current["goals"] if not g.get("withdrawn") or date.fromisoformat(g["withdrawn"]) > day]
        if not active or not all(remaining(selected(root, g), g["target"]) == 0 for g in active):
            continue
        return day, stop
    return None


def start_after_completion(specs, history, today):
    """A rolling sprint starts at its predecessor's result or its own confirmation, whichever is later."""
    for index, current in enumerate(specs):
        following = specs[index + 1] if index + 1 < len(specs) else None
        rolling = following and "estimateDays" in following
        approved = following and following["confirmed"] and following["confirmed"] <= today
        ready = current["start"] <= today and current["confirmed"] and current["confirmed"] <= today
        track = approved or "estimateDays" in current
        result = first_completion(current, history, today) if ready and track else None
        if not result:
            if rolling:
                return specs[:index + 1]
            continue
        day, stop = result
        if not approved:
            current.update(until=stop, end=day)
            return specs[:index + 1]
        since = max(stop, midnight(following["confirmed"]))
        if rolling or since < midnight(following["start"]):
            current.update(until=stop, end=day)
            first = datetime.fromtimestamp(since, BERLIN).date()
            if rolling:
                following["end"] = first + (following["estimateDays"] - 1) * DAY
            else:
                following["plannedStart"] = following["start"].isoformat()
            following.update(since=since, start=first)
    return specs


def sprint_report(spec, history, now, review=False):
    today = datetime.fromtimestamp(now, BERLIN).date()
    first, last = spec["start"], spec["end"]
    start = spec.get("since", midnight(first))
    estimated = "estimateDays" in spec and "until" not in spec
    stop = spec.get("until", midnight(last + DAY))
    closed = "until" in spec or (not estimated and today > last)
    baseline = snapshot(history, start)
    if estimated:
        stop = max(stop, now + 1)
    latest = snapshot(history, stop)
    days = (last-first).days + 1
    measured = today if estimated else min(today, last)
    day = max(0, (measured-first).days + 1)
    elapsed = 1 if closed or today > last else min(1, max(0, (now-start)/(stop-start)))
    confirmed = spec["confirmed"] if spec["confirmed"] and spec["confirmed"] <= today else None
    prior_week = next((h["root"] for h in reversed(history) if h["time"] <= now - 7 * 86400), None)
    goals = [measure(g, baseline, latest, prior_week, day, days, measured, closed, confirmed, elapsed)
             for g in spec["goals"]]
    active = [g for g in goals if not g["withdrawn"]]
    result = {"start": first.isoformat(), "end": last.isoformat(), "closed": closed,
              "days": days, "day": day, "confirmed": confirmed.isoformat() if confirmed else None,
              "contribution": spec.get("contribution"),
              "reached": sum(g["status"] == "erreicht" for g in active), "total": len(active), "goals": goals}
    if estimated:
        result.update(estimated=True, overdue=today > last)
    if "plannedStart" in spec:
        result["plannedStart"] = spec["plannedStart"]
    if "decision" in spec:
        result["decision"] = spec["decision"]
    if review:
        for goal, original in zip(goals, spec["goals"]):
            if (goal["status"] == "nicht erreicht" and history
                    and remaining(selected(history[-1]["root"], original), original["target"]) == 0):
                goal["note"] = (goal["note"] + " Erst nach Sprintende erreicht.").strip()
        for key in ("1", "2"):
            before, after = find(baseline, key), find(latest, key)
            result["delta" + key] = round(after["percent"] - before["percent"], 2) if after and before else None
            if key == "1":
                result["unitsAdded"] = after["units"] - before["units"] if before and after else None
        result["deliveries"] = deliveries(history, baseline, start, stop, spec["goals"] if confirmed else [])
        result["forGoals"] = sum(d["forGoals"] for d in result["deliveries"])
    return result


def carry_over(previous, cutoff, root, ongoing):
    """Only work still missing both at the cutoff and today takes precedence."""
    carried = []
    for goal in previous:
        if goal.get("withdrawn"):
            continue
        missing = remaining(selected(cutoff, goal), goal["target"])
        if missing and remaining(selected(root, goal), goal["target"]):
            reason = (f"Im laufenden Sprint noch {missing} offen." if ongoing
                      else f"Im letzten Sprint {missing} offen geblieben.")
            note = (goal.get("note", "") + " " + reason).strip()
            carried.append(dict(goal, note=note))
    return carried


def prioritize(proposal, previous, carried, root):
    """An unconfirmed follow-up stays as entered until its predecessor has ended."""
    def selector(goal):
        return goal["node"], goal.get("kind"), goal.get("group")

    seen = {selector(g) for g in [*previous, *proposal["goals"]] if g.get("withdrawn")}
    preceding = {(selector(g), g["target"]) for g in previous}
    goals = []
    for goal in [*carried, *proposal["goals"]]:
        key = selector(goal)
        if (key, goal["target"]) in preceding and remaining(selected(root, goal), goal["target"]) == 0:
            continue
        if key not in seen:
            goals.append(goal)
            seen.add(key)
            if len(goals) == 5:
                break
    return dict(proposal, goals=goals) if goals else None


def suggest(start, previous, carried, root):
    """Offer the unfinished work first, then complete parts in the plan's actual order."""
    goals = list(carried)
    excluded = [*carried, *(goal for goal in previous if goal.get("withdrawn"))]
    occupied = {id(row) for goal in excluded for row in selected(root, goal)}

    candidates, labels = [], product_names(root)
    for node in nodes(root):
        groups = {}
        for row in node.get("rows", []):
            if row["open"] and row.get("group") in GROUPS and "order" in row:
                groups.setdefault(row["group"], []).append(row)
        for group, rows in groups.items():
            candidates.append((min(r["order"] for r in rows), node, group, rows))
    for _, node, group, rows in sorted(candidates, key=lambda x: x[0]):
        if len(goals) == 5:
            break
        if occupied.intersection(map(id, rows)):
            continue
        label = GROUPS[group][0]
        where = labels[node["id"]]
        fields = ", ".join(dict.fromkeys(r.get("label", NAMES.get(r["kind"], label)) for r in rows))
        goals.append({"title": f"Für {where} ist „{label}“ vollständig umgesetzt.", "node": node["id"],
                      "acceptance": f"Auf main sind für {where} alle offenen Punkte erledigt ({fields}).",
                      "group": group, "target": "alle"})
        occupied.update(map(id, rows))
    if not goals:
        return None
    parts = []
    for goal in goals:
        rows = selected(root, goal)
        if goal.get("group"):
            part = GROUPS.get(goal["group"], ("Gemeinsamer Lernfluss",))[0]
        else:
            part = rows[0].get("label") or NAMES.get(goal["kind"], goal["title"])
        parts.append(f"{labels[goal['node']]} ({part})")
    contribution = "Der Sprint schließt offene Punkte für " + german_list(list(dict.fromkeys(parts))) + "."
    return {"start": start, "end": start + (6 - start.weekday()) * DAY, "confirmed": None,
            "contribution": contribution, "goals": goals}


def outlook(root, after):
    """Show only fully dated work. Never infer a finish from a partial forecast."""
    start, stop = midnight(after + DAY), midnight(after + 22 * DAY)
    items = []

    def visit(node, path):
        if node["finished"]:
            return
        names = [*path, node["label"]]
        eta = node.get("eta")
        if eta and not node.get("unknown") and start <= eta["late"] < stop:
            items.append({"id": node["id"], "title": " · ".join(names),
                          "date": datetime.fromtimestamp(eta["late"], BERLIN).date().isoformat()})
        else:
            for child in node.get("children", []):
                visit(child, names)

    for node in root["children"]:
        visit(node, [])
    return sorted(items, key=lambda item: (item["date"], item["id"]))


def sprints(config, history, now):
    """Render the approved sprint, an uncommitted proposal and dated reviews on main."""
    specs = validate(config)
    history = [commit for commit in history if commit["time"] <= now]
    today = datetime.fromtimestamp(now, BERLIN).date()
    monday = today - today.weekday() * DAY
    first = specs[0]["start"] if specs else monday
    reviews = []
    for weeks in (2, 1):
        start = first - 7 * weeks * DAY
        if start <= today:
            reviews.append({"start": start, "end": start + 6 * DAY, "goals": [], "confirmed": None})
    specs = start_after_completion(specs, history, today)
    current = proposal = None
    for spec in specs:
        approved = spec["confirmed"] and spec["confirmed"] <= today
        if spec is specs[-1] and "estimateDays" in spec and approved and spec["start"] <= today:
            # Keep the completed result visible until the next sprint starts.
            current = spec
        elif "until" in spec or spec["end"] < today:
            if approved:
                reviews.append(spec)
        elif approved and spec["start"] <= today:
            current = spec
        elif not proposal:
            proposal = spec

    root = history[-1]["root"] if history else None
    if root and (not proposal or (not current and not proposal["confirmed"])):
        previous = current or next((item for item in reversed(reviews) if item["confirmed"]), None)
        before = previous["goals"] if previous else []
        cutoff = snapshot(history, previous.get("until", midnight(previous["end"] + DAY))) if previous else None
        carried = carry_over(before, cutoff, root, current is not None)
        if proposal and previous:
            proposal = prioritize(proposal, before, carried, root)
        elif not proposal and not (current and ("estimateDays" in current or current.get("plannedStart", "") > today.isoformat())):
            start = monday + 7 * DAY if current or today.weekday() > 0 else monday
            if (previous and (previous["start"], previous["end"]) == KICKOFF
                    and today <= date(2026, 12, 20)):
                start = previous["end"] + DAY
            proposal = suggest(start, before, carried, root)
    proposed = sprint_report(proposal, history, now) if proposal else None
    if proposed:
        proposed["notices"] = shared_pace(proposal["goals"], root, proposed["days"])
    return {
        "current": sprint_report(current, history, now, True) if current else None,
        "proposal": proposed,
        "review": [sprint_report(item, history, now, True) for item in reversed(reviews)],
        "outlook": outlook(root, current["end"] if current else monday + 6 * DAY) if root else [],
        "choice": "Zur Wahl stehen die Arbeit an den hessischen Kursen und der gemeinsame Lernfluss "
                  "für Mathematik und Physik." if proposal and not proposal["confirmed"] else "",
    }


def sunday_report(schedule, learning_goals=None):
    """Render the Sunday snapshot, including the week before the first approved sprint."""
    def period(item):
        first, last = (date.fromisoformat(item[key]) for key in ("start", "end"))
        if item.get("estimated"):
            label = "Schätzung überschritten" if item["overdue"] else "Abschluss geschätzt"
            return f"seit {first:%d.%m.%Y} · {label} {last:%d.%m.%Y}"
        if first == last:
            return f"{first.day}. {MONTHS[first.month - 1]} {first.year}"
        if first.month == last.month:
            return f"{first.day}. bis {last.day}. {MONTHS[last.month - 1]} {last.year}"
        return f"{first:%d.%m.%Y} bis {last:%d.%m.%Y}"

    def difference(value):
        return "nicht messbar" if value is None else f"{value:+.2f}".replace(".", ",") + " Prozentpunkte"

    active = schedule["current"]
    previous = next(iter(schedule["review"]), None)
    transition = (active and previous and active["day"] == 1 and not active["closed"]
                  and (active.get("plannedStart") or (active.get("estimated") and previous["end"] == active["start"])))
    week = previous if transition else active or previous
    lines = []
    if week:
        plural = "Ziel" if week["total"] == 1 else "Zielen"
        status = f"{week['reached']} von {week['total']} {plural} erreicht" if week["total"] else "ohne Sprintziele"
        count = len(week["deliveries"])
        shipped = f"{count} " + ("Lieferung" if count == 1 else "Lieferungen")
        contribution = " · " + week["contribution"] if week.get("contribution") else ""
        shipped = " · " + shipped if learning_goals is None else ""
        heading = "Zwischenstand" if learning_goals is not None and not week["closed"] else "Rückblick"
        lines.append(f"{heading} {period(week)} · {status}{shipped}{contribution}")
        if learning_goals is not None:
            goals = learning_goals
            lines.append(f"Auf main · {goals['pathCount']} abgesicherte Lernwege bis zum Abitur"
                         f" · {goals['done']} von {goals['total']} Einheiten geprüft"
                         f" · {len(goals['places'])} von {goals['placesTotal']} Angeboten für beide Fächer geprüft")
            if week.get("decision"):
                lines.append(week["decision"])
        else:
            added = week["unitsAdded"]
            scope = "" if added is None else f" · {added:+d} Einheiten in Hessen"
            lines.append(f"Stand {'am Ende' if week['closed'] else 'bis heute'} · Hessen {difference(week['delta1'])}"
                         f" · Lernfluss {difference(week['delta2'])}{scope}")
        pending = []
        for goal in week["goals"]:
            if goal["withdrawn"] or goal["status"] == "erreicht":
                continue
            name = goal.get("checkLabel") or NAMES.get(goal["kind"]) or GROUPS.get(goal["kind"], ("Lernfluss",))[0]
            target = goal["total"] if goal["target"] == "alle" else goal["target"]
            amount = "ohne Messwert" if goal["current"] is None else f"{goal['current']} von {target}"
            label = f"{goal['node']} {name}" if learning_goals is None else goal['title']
            pending.append(f"{label} {amount}")
        if pending:
            label = "Am Sprintende offen" if week["closed"] else "Noch offen"
            lines.append(label + " · " + " · ".join(pending))
    else:
        lines.append("Rückblick · Noch keine gemessene Woche.")
    proposal = active if transition else schedule["proposal"]
    if proposal:
        label = "Bestätigter Sprint" if proposal["confirmed"] else "Vorschlag, noch nicht bestätigt"
        lines.append(f"{label} · {period(proposal)} · {proposal['contribution']}")
        if learning_goals is not None:
            return "\n".join(" ".join(line.split()) for line in lines)
        for goal in proposal["goals"]:
            if goal["withdrawn"]:
                lines.append(f"– {goal['title']} · gestrichen am {goal['withdrawn']}")
                continue
            amount = "offene Menge unbekannt" if goal["open"] is None else f"{goal['open']} offen"
            warn = " · über dem gemessenen Tempo" if goal["ambitious"] else ""
            lines.append(f"– {goal['title']} · {amount} · {goal['pace'] or 'Tempo unbekannt'}{warn}")
        summary = " ".join([*proposal.get("notices", []), schedule["choice"]]).strip()
        if summary:
            lines.append(summary)
    else:
        lines.append("Kein weiterer Sprint vorgeschlagen.")
    return "\n".join(" ".join(line.split()) for line in lines)

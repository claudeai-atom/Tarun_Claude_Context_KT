# Prototype update 06: Injury journey part 2 - case file, body map, medical workspace (2026-11-27)

Apply after update 05 passes its checks. Part 3 (07) = treatment, exercises, return plan, rehab, check-ins, downloads. Field lists are for clinical review; areas and illness groups are simplified from the IOC 2020 consensus. Masking is visual only.

---

Update the existing AMS prototype: after a Medic or Physio claims or is assigned a case, they build its **case file**. Change only what is listed. Keep unchanged: update 05 rules (reporting, availability, stages, Medical hold, Reported in error, limits, inaction alerts), Return Plan stages and controls, Physio proposals, concerns, Ask to return, I'm not ready, attendance, load, Psychology privacy, styling, demo clock. Reuse the existing case detail, body map, notes, measurements, tasks, files, red-flag list, recurrence flag, release panel and closure components; move or extend them, don't duplicate. These rules replace conflicting earlier ones.

## 1. One record
- The report already opens the case. **Create case file** adds clinical details to that case. Never create a second record.
- Available to the owner, any Medic and care-team Physios, only after claim or assignment. An unclaimed case shows Claim instead.
- States: Not started, Draft, Created (show "Case file: Draft"). This is separate from case stage and availability. A missing or draft file never blocks changing availability or limits.
- One file per incident. It can hold several injuries, with exactly one marked **Primary**. An unrelated problem gets its own case.

## 2. Create flow (phone and desktop, under 2 minutes)
Three steps: **Check details -> Injury or Illness -> Review and create**. Autosave draft; resume where left off.
- Prefill and show read-only: athlete, sport, roster, reporter and role, observation, warning signs, report time, linked session, earlier cases, last 28 days of load, sessions missed. Show further reports on the same case in order.
- Problem type defaults from the report reason; the clinician can change it with a reason.

**Injury, required:** body area and side, injury type, onset date (time optional), main complaint, pain now 0-10 reported by the athlete (or **Not assessed**; no default value), history.
- Injury type: Muscle, Tendon, Joint or ligament, Fracture, Bone stress, Cartilage, Brain or spinal cord, Nerve, Bruise, Skin wound, Other, **Not yet known**.
- History: New, Repeat after full recovery, Flare-up before full recovery, Related later problem, Unknown. Show matching earlier cases; never choose automatically.

**Illness, required:** body system, symptoms, onset date, main complaint, history. Optional: likely cause (default Not yet known), pain.
- Body system: Cardiovascular, Skin, Dental, Hormonal, Digestive, Urinary or genital, Blood, Musculoskeletal, Neurological, Eye, Ear, Mental health, Respiratory, Heat or temperature, Multiple, Unknown.
- Likely cause: Allergic, Environmental, Immune or inflammatory, Infection, Growth or tumour, Metabolic or nutrition, Clotting or bleeding, Long-term condition, Developmental, Drug or poisoning, Multiple, Not yet known.
- Illness shows no body map or injury fields.

## 3. Body map
- Front and back views. Tap a region, then confirm side: Left, Right, Both, Midline.
- Areas: Head, Neck, Shoulder, Upper arm, Elbow, Forearm, Wrist, Hand, Chest, Upper back, Lower back or pelvis, Abdomen, Hip or groin, Thigh, Knee, Lower leg, Ankle, Foot, Unspecified.
- Searchable list as an alternative; keyboard accessible; large touch targets.
- Optional pin and short exact-location note.
- **Add another injury** from this incident. Number markers and list them under the map, each with its own area, side, pin, type, history and findings. Changing Primary is audited. Selection uses numbers and labels, not colour alone.
- Entered by mistake: mark an injury "Removed" with a reason; keep history. A created injury file always has one Primary.

## 4. Assessments (added over time)
**Add assessment** creates a dated entry for one injury or the illness. Every section is optional; save as draft or sign. Signed entries follow the existing note rules (edit window, then addendum, entered in error). Never overwrite an earlier assessment.
- **How it happened:** Single event, Repeated stress, Both, Unknown; symptoms Sudden or Gradual; activity (Warm-up, Training, Competition, Conditioning, Daily life, Other, Unknown); setting.
- **Contact (injury):** None; Indirect through a person; Indirect through an object; Direct with a person; Direct with an object; Unknown.
- **Pain:** now, at rest, during movement, worst in 24 hours (each 0-10, reported by athlete), pain type, what worsens, what eases.
- **Athlete's account:** symptoms, effect on daily life and sport, previous treatment.
- **Examination:** swelling, bruising, movement, strength, weight-bearing, function, named tests with result; for paired body parts, affected and other side next to each other.
- **Safety:** urgent warning signs, allergies, relevant medicines, medical history.
- **Evidence:** scans, tests, referrals, photos, reports (existing files stub).
- Blank shows **Not assessed**, never Normal or 0.
- **Compare with previous:** show last and current values side by side. "Copy previous" copies plan-type text only, never pain scores, measurements or findings.
- Don't calculate a diagnosis, severity, risk or clearance from any entry.

## 5. Clinical judgement
- Medic or care-team Physio records a **Working impression** per injury or illness, labelled with author and role.
- **Only a Medic** records or changes a **Confirmed diagnosis** (free text, optional code field left blank). Keep earlier versions. A Physio sees it read-only.
- Clinical severity is an optional clinician note. Expected return range reuses the existing **Estimate** field.
- Time out is calculated, not typed: days from the day after onset to the day before the athlete is Fit again. Show total, Unfit days and Restricted days, "so far" while open, and band 0, 1-7, 8-28, or over 28 days. If days since onset have no recorded availability, show them as "Status not recorded".

## 6. Case file layout
Sticky header: athlete, "Availability · Case stage", Urgent, owner, next review, **one clear next action** (e.g. Create case file, Resume draft, Add assessment, Medic: confirm diagnosis, Review overdue).
Tabs: **Summary** (limits, primary injury, impression or diagnosis, latest pain, care team, concerns), **Injury and assessments** (body map, injuries, assessment history), **Return plan** (existing, unchanged), **Notes and files** (existing), **Timeline** (all changes with who, role, time, reason). Keep release and closure actions where they fit. Don't add empty Treatment, Exercises or Check-ins tabs yet; keep any existing check-in data visible in Summary.

## 7. Medical workspace
- **My cases** for Medic and Physio, with views: Urgent, Unclaimed, Mine, Medic needed (open cases), Review overdue, Case file not created.
- Row: athlete, status line, primary area (care team only), owner, next review, one next action. Urgent first, then oldest overdue. Filters: sport, roster, stage.
- A non-care-team Physio sees only athlete, status line, owner and Urgent for others' cases, and can claim only unclaimed ones.

## 8. Access
- **Medic and care team only:** entire case file, body map, injuries, assessments, pain, impression, diagnosis, notes, files, case timeline and clinical history. Apply the same check to profile, search, command palette, tooltips, dashboards, notifications, audit lines and direct links.
- Other staff keep only the update 05 status view.
- **Athlete:** status view plus summaries a Medic releases. No body map, impression or diagnosis unless included in a released summary.
- Earlier cases and linked sessions from Psychology must not appear to anyone without Psychology access.
- A Medic can add or remove care-team Physios; removal ends access immediately.

## 9. Demo data
- Add a second Medic, **Dr. Sameer Khan**, as backup. Any Medic can act on any case, including Fit.
- Seed: a claimed case with no case file; a saved draft; an injury file with two injuries and one primary; three dated assessments showing change; a Physio impression awaiting diagnosis; a confirmed diagnosis; an illness file; a repeat injury with its earlier case. Update existing seeded cases to this structure.

## Check before finishing
1. Creating a case file never creates a second case.
2. Injury creation works with "Not yet known" type and "Not assessed" pain; nothing defaults to 0.
3. Two injuries show two numbered markers and exactly one Primary.
4. A Physio can save an impression but not a confirmed diagnosis.
5. A new assessment leaves earlier ones unchanged.
6. As Coach, Team Manager, Admin and a non-care-team Physio, no body area or diagnosis appears anywhere, including search and direct links.
7. Dr. Sameer Khan can confirm a diagnosis and set Fit.
8. Illness shows no body map.

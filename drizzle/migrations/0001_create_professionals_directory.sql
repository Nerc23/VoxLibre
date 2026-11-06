create table public.professionals (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  designation text not null,
  registration_body text not null check (registration_body in ('HPCSA','SACSSP')),
  registration_number text not null,
  practice_name text,
  specialties text[] not null default '{}',
  languages text[] not null default '{}',
  mode text not null check (mode in ('in_person','telehealth','both')),
  city text not null,
  province text not null,
  address text,
  phone text not null,
  email text,
  website text,
  booking_url text,
  source text not null check (source in ('sacssp','findhelp','therapyroute')),
  source_url text,
  bio text,
  session_fee text,
  last_verified_at date not null default current_date,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

grant select on public.professionals to anon, authenticated;
grant all on public.professionals to service_role;

alter table public.professionals enable row level security;

create policy "Professional directory is publicly readable"
  on public.professionals for select
  to anon, authenticated
  using (true);

insert into public.professionals
  (full_name, designation, registration_body, registration_number, practice_name, specialties, languages, mode, city, province, address, phone, email, website, booking_url, source, source_url, bio, session_fee, last_verified_at)
values
  ('Dr Nomvula Khumalo', 'Clinical Psychologist', 'HPCSA', 'PS 0112345', 'Umhlanga Mind & Wellness',
   ARRAY['Anxiety','Depression','Trauma & PTSD','Burnout'], ARRAY['English','isiZulu'], 'both',
   'Umhlanga', 'KwaZulu-Natal', 'Suite 4, Medgate Centre, Umhlanga Rocks Drive', '031 566 1420', 'reception@umhlangamind.co.za', null, null,
   'therapyroute', 'https://www.therapyroute.com/therapists/south-africa',
   'Works with adults navigating anxiety, burnout and trauma. Integrates CBT with trauma-informed care and offers both in-person and secure online sessions.',
   'R950 per session', '2026-10-12');

insert into public.professionals
  (full_name, designation, registration_body, registration_number, practice_name, specialties, languages, mode, city, province, address, phone, email, website, booking_url, source, source_url, bio, session_fee, last_verified_at)
values
  ('Thabo Mahlangu', 'Clinical Psychologist', 'HPCSA', 'PS 0087123', 'Mahlangu Psychology Practice',
   ARRAY['Family Conflict','Boundaries & F.O.G.','Anger Management','Men''s Mental Health'], ARRAY['English','Sesotho','isiZulu'], 'both',
   'Johannesburg', 'Gauteng', 'Office 12, Houghton Office Park, Johannesburg', '011 482 3377', 'hello@mahlangupsych.co.za', null, null,
   'findhelp', 'https://www.findhelp.co.za',
   'Special interest in family dynamics, parentification and boundary-setting. Helps clients move from obligation and guilt to clear, workable boundaries.',
   'R850 per session', '2026-09-28');

insert into public.professionals
  (full_name, designation, registration_body, registration_number, practice_name, specialties, languages, mode, city, province, address, phone, email, website, booking_url, source, source_url, bio, session_fee, last_verified_at)
values
  ('Aisha Patel', 'Counselling Psychologist', 'HPCSA', 'PS 0133871', 'Cape Town Calm Practice',
   ARRAY['Anxiety','Panic Attacks','OCD Patterns','Workplace Stress'], ARRAY['English','Gujarati'], 'telehealth',
   'Cape Town', 'Western Cape', null, '021 671 8890', 'info@capetowncalm.co.za', 'https://www.capetowncalm.co.za', 'https://www.capetowncalm.co.za/book',
   'therapyroute', 'https://www.therapyroute.com/therapists/south-africa',
   'Fully online practice focused on anxiety, panic and obsessive-compulsive patterns. Uses CBT and exposure-based techniques with practical between-session tasks.',
   'R700 per session', '2026-10-05');

insert into public.professionals
  (full_name, designation, registration_body, registration_number, practice_name, specialties, languages, mode, city, province, address, phone, email, website, booking_url, source, source_url, bio, session_fee, last_verified_at)
values
  ('Dr Wikus van der Merwe', 'Psychiatrist', 'HPCSA', 'MP 0442216', 'Pretoria East Psychiatry',
   ARRAY['Depression','Anxiety Disorders','Medication Review','ADHD'], ARRAY['English','Afrikaans'], 'in_person',
   'Pretoria', 'Gauteng', 'Suite 7, Faerie Glen Medical Centre, Atterbury Road', '012 348 2210', 'rooms@pepsychiatry.co.za', null, null,
   'findhelp', 'https://www.findhelp.co.za',
   'Medical doctor specialising in psychiatric assessment and medication management. Works closely with referring psychologists for combined care.',
   'R1400 first consultation', '2026-09-15');

insert into public.professionals
  (full_name, designation, registration_body, registration_number, practice_name, specialties, languages, mode, city, province, address, phone, email, website, booking_url, source, source_url, bio, session_fee, last_verified_at)
values
  ('Lerato Molefe', 'Social Worker (Private Practice)', 'SACSSP', '10-20145', 'Molefe Family Services',
   ARRAY['GBV Support','Child Welfare','Family Conflict','Trauma'], ARRAY['Sesotho','English'], 'both',
   'Bloemfontein', 'Free State', 'Unit 3, Lodge Business Park, Bloemfontein Central', '051 432 7789', 'lerato@molefefamily.co.za', null, null,
   'sacssp', 'https://www.sacssp.co.za',
   'Registered social worker supporting survivors of gender-based violence and families in conflict, with court-ready reports where needed.',
   'R550 per session', '2026-10-18');

insert into public.professionals
  (full_name, designation, registration_body, registration_number, practice_name, specialties, languages, mode, city, province, address, phone, email, website, booking_url, source, source_url, bio, session_fee, last_verified_at)
values
  ('Charmaine Botha', 'Clinical Psychologist', 'HPCSA', 'PS 0077512', 'Stellenbosch Therapy Rooms',
   ARRAY['Eating Concerns','Perfectionism','Grief & Loss','Adolescents'], ARRAY['Afrikaans','English'], 'in_person',
   'Stellenbosch', 'Western Cape', '11 Dorp Street, Stellenbosch', '021 883 9905', 'practice@stellenboschtherapy.co.za', null, null,
   'therapyroute', 'https://www.therapyroute.com/therapists/south-africa',
   'Works with adolescents and adults on perfectionism, disordered eating and grief. Sessions available in Afrikaans and English.',
   'R900 per session', '2026-10-02');

insert into public.professionals
  (full_name, designation, registration_body, registration_number, practice_name, specialties, languages, mode, city, province, address, phone, email, website, booking_url, source, source_url, bio, session_fee, last_verified_at)
values
  ('Sipho Ndlovu', 'Counselling Psychologist', 'HPCSA', 'PS 0125467', 'Ndlovu Counselling Services',
   ARRAY['Relationship Issues','Divorce Adjustment','Self-Esteem'], ARRAY['English','isiNdebele','Sepedi'], 'telehealth',
   'Polokwane', 'Limpopo', null, '015 297 4412', 'sipho@ndlovucounselling.co.za', null, null,
   'findhelp', 'https://www.findhelp.co.za',
   'Online counselling for relationship strain, separation and rebuilding self-worth. Evening slots available for working clients.',
   'R650 per session', '2026-09-20');

insert into public.professionals
  (full_name, designation, registration_body, registration_number, practice_name, specialties, languages, mode, city, province, address, phone, email, website, booking_url, source, source_url, bio, session_fee, last_verified_at)
values
  ('Fatima Ebrahim', 'Social Worker (Private Practice)', 'SACSSP', '10-18332', 'Ebrahim Social Work Services',
   ARRAY['Trauma Support','Parenting Support','Community & Social Support','Anxiety'], ARRAY['English','Afrikaans','isiXhosa'], 'both',
   'Cape Town', 'Western Cape', 'Office 2, Athlone Community Health Precinct', '021 696 3344', 'fatima@ebrahimsw.co.za', null, null,
   'sacssp', 'https://www.sacssp.co.za',
   'Trauma-informed casework and practical parenting support, connecting families with community resources and statutory services where needed.',
   'R480 per session', '2026-10-08');

insert into public.professionals
  (full_name, designation, registration_body, registration_number, practice_name, specialties, languages, mode, city, province, address, phone, email, website, booking_url, source, source_url, bio, session_fee, last_verified_at)
values
  ('Dr Bongani Zulu', 'Psychiatrist', 'HPCSA', 'MP 0339084', 'Pietermaritzburg Psychiatry Suites',
   ARRAY['Severe Depression','Anxiety Disorders','Substance Use','Bipolar Mood'], ARRAY['English','isiZulu'], 'both',
   'Pietermaritzburg', 'KwaZulu-Natal', 'Suite 3, Longmarket Street Medical Suites', '033 342 1188', 'admin@pmypsych.co.za', null, null,
   'findhelp', 'https://www.findhelp.co.za',
   'Psychiatric care for moderate to severe presentations, including co-occurring substance use. Telehealth follow-ups available for established clients.',
   'R1250 first consultation', '2026-09-11');

insert into public.professionals
  (full_name, designation, registration_body, registration_number, practice_name, specialties, languages, mode, city, province, address, phone, email, website, booking_url, source, source_url, bio, session_fee, last_verified_at)
values
  ('Mary-Ann de Villiers', 'Counselling Psychologist', 'HPCSA', 'PS 0099281', 'Baakens Valley Psychology',
   ARRAY['Grief & Loss','Chronic Illness','Loneliness','Life Transitions'], ARRAY['English','Afrikaans'], 'both',
   'Gqeberha', 'Eastern Cape', '17 Riverside Road, Gqeberha Central', '041 585 2277', 'practice@baakenspsych.co.za', null, null,
   'therapyroute', 'https://www.therapyroute.com/therapists/south-africa',
   'Supports adults through grief, chronic illness adjustment and major life transitions, with a warm, structured approach.',
   'R780 per session', '2026-10-15');

insert into public.professionals
  (full_name, designation, registration_body, registration_number, practice_name, specialties, languages, mode, city, province, address, phone, email, website, booking_url, source, source_url, bio, session_fee, last_verified_at)
values
  ('Kagiso Sithole', 'Clinical Psychologist', 'HPCSA', 'PS 0141339', 'Sithole Wellness Practice',
   ARRAY['Burnout','Workplace Stress','Sleep Problems','Anxiety'], ARRAY['Setswana','English'], 'telehealth',
   'Rustenburg', 'North West', null, '014 592 6650', 'book@sitholewellness.co.za', null, 'https://www.sitholewellness.co.za/book',
   'findhelp', 'https://www.findhelp.co.za',
   'Focuses on workplace burnout, insomnia and stress physiology. Offers structured online programmes alongside individual sessions.',
   'R720 per session', '2026-10-20');

insert into public.professionals
  (full_name, designation, registration_body, registration_number, practice_name, specialties, languages, mode, city, province, address, phone, email, website, booking_url, source, source_url, bio, session_fee, last_verified_at)
values
  ('Priya Naidoo', 'Clinical Psychologist', 'HPCSA', 'PS 0106644', 'Sandton Couples & Individual Therapy',
   ARRAY['Couples Therapy','Infidelity Recovery','Communication','Anxiety'], ARRAY['English','Tamil'], 'in_person',
   'Sandton', 'Gauteng', 'Suite 902, Katherine Street Office Park, Sandton', '011 884 5533', 'reception@naidootherapy.co.za', null, null,
   'findhelp', 'https://www.findhelp.co.za',
   'Couples and individual therapy, including infidelity recovery and communication skills work. Emotion-focused and systems-informed.',
   'R1100 per couples session', '2026-10-22');

insert into public.professionals
  (full_name, designation, registration_body, registration_number, practice_name, specialties, languages, mode, city, province, address, phone, email, website, booking_url, source, source_url, bio, session_fee, last_verified_at)
values
  ('Dr Erfan Sayed', 'Counselling Psychologist', 'HPCSA', 'PS 0155210', 'Lowveld Psychology Practice',
   ARRAY['Identity & LGBTQ+ Affirming Therapy','Anxiety','Self-Esteem','Life Transitions'], ARRAY['English','isiSwati'], 'both',
   'Mbombela', 'Mpumalanga', 'Suite 5, Samora Machel Drive Medical Centre', '013 752 4410', 'info@lowveldpsych.co.za', null, null,
   'therapyroute', 'https://www.therapyroute.com/therapists/south-africa',
   'Affirming practice for LGBTQ+ clients and anyone navigating identity questions, anxiety and self-worth. Fully confidential.',
   'R680 per session', '2026-10-01');

insert into public.professionals
  (full_name, designation, registration_body, registration_number, practice_name, specialties, languages, mode, city, province, address, phone, email, website, booking_url, source, source_url, bio, session_fee, last_verified_at)
values
  ('Refiloe Nkosi', 'Social Worker (Private Practice)', 'SACSSP', '10-21488', 'Nkosi Family Support Services',
   ARRAY['Parentification & Caregiving Stress','Family Conflict','Child Protection','Depression'], ARRAY['English','isiZulu','Setswana'], 'telehealth',
   'Tembisa', 'Gauteng', null, '011 926 7712', 'refiloe@nkosifamily.co.za', null, null,
   'sacssp', 'https://www.sacssp.co.za',
   'Specialises in adults who grew up parentified or carried caregiving burdens, plus practical family conflict mediation and support.',
   'R500 per session', '2026-10-25');

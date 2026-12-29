-- ============================================================================
-- FORMULE AUTO FRANCE : installation de la base
-- À coller en une seule fois dans Supabase : SQL Editor, puis Run.
--
-- AVANT : créer le compte du client dans Authentication > Users, avec
-- l'adresse écrite juste en dessous.
--
-- En cas de message d'erreur, rien n'est modifié : corriger, puis relancer.
-- ============================================================================
select set_config('formule.compte', 'formuleautofrance@gmail.com', false);

do $$
begin
  if not exists (select 1 from auth.users where email = lower(current_setting('formule.compte'))) then
    raise exception 'Le compte % n''existe pas encore. Créez-le dans Authentication > Users, puis relancez ce script.',
      current_setting('formule.compte');
  end if;
end $$;


-- ----------------------------------------------------------------------------
-- 1. Administrateur
-- Un compte n'a de droits que s'il figure ici. Aucune règle d'écriture :
-- personne ne peut s'ajouter depuis le site.
-- ----------------------------------------------------------------------------
create table public.administrateurs (
  compte uuid primary key references auth.users (id) on delete cascade
);
alter table public.administrateurs enable row level security;
revoke all on public.administrateurs from anon, authenticated;
grant select on public.administrateurs to authenticated;

create policy "Un compte ne voit que sa propre ligne"
  on public.administrateurs for select to authenticated
  using (compte = (select auth.uid()));

insert into public.administrateurs (compte)
  select id from auth.users where email = lower(current_setting('formule.compte'));

create function public.est_administrateur() returns boolean
  language sql stable set search_path = ''
  as $$ select exists (select 1 from public.administrateurs where compte = (select auth.uid())) $$;
revoke all on function public.est_administrateur() from public, anon;
grant execute on function public.est_administrateur() to authenticated;


-- ----------------------------------------------------------------------------
-- 2. Véhicules
-- ----------------------------------------------------------------------------
create table public.vehicules (
  -- Adresse de la fiche : /acheter/<id>
  id text primary key check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  statut text not null default 'en_ligne' check (statut in ('en_ligne', 'vendu')),
  a_la_une boolean not null default false,
  genre text not null default 'Voiture' check (genre in ('Voiture', 'Moto', 'Scooter')),
  marque text not null check (marque <> ''),
  modele text not null check (modele <> ''),
  version text,
  annee integer check (annee between 1900 and 2100),
  kilometrage integer check (kilometrage between 0 and 9999999),
  carburant text check (carburant in ('Essence', 'Diesel', 'Hybride', 'Hybride rechargeable', 'Électrique', 'GPL')),
  boite text check (boite in ('Manuelle', 'Automatique')),
  cylindree text,
  prix integer check (prix between 0 and 9999999),
  a_debattre boolean not null default false,
  sur_rendez_vous boolean not null default false,
  annonce text check (annonce ~ '^https://([a-z0-9-]+\.)*leboncoin\.fr/'),
  description text,
  equipements text[] not null default '{}',
  -- Lignes « nom, valeur » : [["Couleur", "Noir"], ...]
  details jsonb not null default '[]' check (jsonb_typeof(details) = 'array'),
  historique jsonb not null default '[]' check (jsonb_typeof(historique) = 'array'),
  historique_source text,
  -- La première est la photo principale. /photos/... = photo du site, sinon fichier du stockage.
  photos text[] not null default '{}',
  -- Partie visible de la photo principale quand elle est recadrée : 0 = haut ou gauche, 100 = bas ou droite
  cadrage integer not null default 50 check (cadrage between 0 and 100),
  photo_entiere boolean not null default false,
  cree_le timestamptz not null default now()
);
alter table public.vehicules enable row level security;
revoke all on public.vehicules from anon, authenticated;
grant select on public.vehicules to anon, authenticated;
grant insert, update, delete on public.vehicules to authenticated;

create policy "Tout le monde lit les annonces en ligne"
  on public.vehicules for select to anon, authenticated
  using (statut = 'en_ligne');
create policy "L'administrateur lit toutes les annonces"
  on public.vehicules for select to authenticated
  using ((select public.est_administrateur()));
create policy "L'administrateur ajoute"
  on public.vehicules for insert to authenticated
  with check ((select public.est_administrateur()));
create policy "L'administrateur modifie"
  on public.vehicules for update to authenticated
  using ((select public.est_administrateur()))
  with check ((select public.est_administrateur()));
create policy "L'administrateur supprime"
  on public.vehicules for delete to authenticated
  using ((select public.est_administrateur()));

-- Un seul véhicule à la une : le nouveau remplace l'ancien.
create function public.une_seule_une() returns trigger
  language plpgsql set search_path = ''
  as $$
begin
  update public.vehicules set a_la_une = false where a_la_une and id <> new.id;
  return null;
end $$;
revoke all on function public.une_seule_une() from public, anon, authenticated;

create trigger une_seule_une
  after insert or update of a_la_une on public.vehicules
  for each row when (new.a_la_une)
  execute function public.une_seule_une();


-- ----------------------------------------------------------------------------
-- 3. Photos
-- Une photo s'affiche avec son adresse exacte ; seul l'administrateur peut
-- lister, ajouter ou supprimer. JPEG seulement, 3 Mo au plus.
-- ----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('vehicules', 'vehicules', true, 3145728, array['image/jpeg']);

create policy "Vehicules : l'administrateur liste les photos"
  on storage.objects for select to authenticated
  using (bucket_id = 'vehicules' and (select public.est_administrateur()));
create policy "Vehicules : l'administrateur ajoute des photos"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'vehicules' and (select public.est_administrateur()));
create policy "Vehicules : l'administrateur supprime des photos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'vehicules' and (select public.est_administrateur()));


-- ----------------------------------------------------------------------------
-- 4. Véhicules de départ (formule-auto-vehicules.txt, sans les sections
--    « À confirmer avec le vendeur »)
-- ----------------------------------------------------------------------------
insert into public.vehicules
  (id, a_la_une, genre, marque, modele, version,
   annee, kilometrage, carburant, boite, cylindree, prix, a_debattre, sur_rendez_vous,
   annonce,
   description,
   equipements,
   details,
   historique, historique_source,
   photos,
   cadrage, photo_entiere, cree_le)
values
  ('peugeot-208-gti-2015', true, 'Voiture', 'Peugeot', '208 GTI', '1.6 THP 200 ch',
   2015, 151500, 'Essence', 'Manuelle', null, 6490, false, true,
   'https://www.leboncoin.fr/ad/voitures/3326999215',
   'Peugeot 208 GTI de 2015, noire, avec le moteur essence 1.6 THP de 200 ch et une boîte manuelle 6 rapports. Une petite sportive au look affirmé, agréable à conduire. Contrôle technique valide. Rapport d’historique disponible.',
   array['Jantes alliage GTI', 'Pack extérieur sportif GTI', 'Sièges sport GTI', 'Sellerie sport avec surpiqûres rouges', 'Volant sport GTI', 'Pédalier aluminium', 'Écran tactile multifonction', 'Bluetooth', 'Régulateur et limiteur de vitesse', 'Feux diurnes LED', 'Ordinateur de bord', 'Vitres électriques', 'Rétroviseurs électriques', 'Direction assistée'],
   '[["Mise en circulation","03/2015"],["Rapports","6"],["Puissance","200 ch, 11 CV fiscaux"],["Type","Berline, 3 portes, 5 places"],["Couleur","Noir"],["Contrôle technique","Valide"]]',
   '[["Propriétaires","4"],["Origine","Une importation a été identifiée"],["Accidents","Aucun sinistre ni expertise lié à un accident dans les informations disponibles"],["Usage professionnel","Aucun détecté dans les informations disponibles"]]', 'Selon le rapport Autoviza.',
   array['/photos/peugeot-208-gti-2015-1.jpg', '/photos/peugeot-208-gti-2015-2.jpg', '/photos/peugeot-208-gti-2015-3.jpg', '/photos/peugeot-208-gti-2015-4.jpg', '/photos/peugeot-208-gti-2015-5.jpg', '/photos/peugeot-208-gti-2015-6.jpg', '/photos/peugeot-208-gti-2015-7.jpg'],
   65, false, now() - interval '0 minutes'),
  ('mercedes-cla-200-2013', false, 'Voiture', 'Mercedes-Benz', 'CLA 200', 'Diesel 136 ch, boîte manuelle',
   2013, 298900, 'Diesel', 'Manuelle', null, 5990, false, false,
   'https://www.leboncoin.fr/ad/voitures/3335106239',
   'Mercedes-Benz CLA 200 diesel de 2013, 136 ch, avec boîte manuelle. Une berline élégante et confortable, qui a principalement effectué de longs trajets sur autoroute. Embrayage et pneus remplacés, révision effectuée, véhicule non-fumeur. Contrôle technique valide.',
   '{}',
   '[["Mise en circulation","09/2013"],["Puissance","136 ch, 7 CV fiscaux"],["Type","Berline, 4 portes, 5 places"],["Contrôle technique","Valide"]]',
   '[]', null,
   array['/photos/mercedes-cla-200-2013-1.jpg', '/photos/mercedes-cla-200-2013-2.jpg', '/photos/mercedes-cla-200-2013-3.jpg', '/photos/mercedes-cla-200-2013-4.jpg', '/photos/mercedes-cla-200-2013-5.jpg', '/photos/mercedes-cla-200-2013-6.jpg'],
   61, false, now() - interval '1 minutes'),
  ('bmw-serie-1-116d-2011', false, 'Voiture', 'BMW', 'Série 1', '116d 116 ch, Pack M',
   2011, 291300, 'Diesel', 'Manuelle', null, 3890, false, false,
   'https://www.leboncoin.fr/ad/voitures/3335117095',
   'BMW Série 1 116d blanche de 2011, 116 ch, finition Pack M, avec boîte manuelle. Le véhicule affiche 291 300 km. Son moteur a été remplacé par un professionnel : le moteur installé affiche environ 190 000 km. Contrôle technique valide.',
   array['Pack M'],
   '[["Moteur installé","Environ 190 000 km (moteur remplacé)"],["Mise en circulation","05/2011"],["Puissance","116 ch, 6 CV fiscaux"],["Type","Berline, 3 portes, 4 places"],["Couleur","Blanc"],["Contrôle technique","Valide"]]',
   '[]', null,
   array['/photos/bmw-serie-1-116d-2011-1.jpg', '/photos/bmw-serie-1-116d-2011-2.jpg', '/photos/bmw-serie-1-116d-2011-3.jpg', '/photos/bmw-serie-1-116d-2011-4.jpg', '/photos/bmw-serie-1-116d-2011-5.jpg', '/photos/bmw-serie-1-116d-2011-6.jpg'],
   61, false, now() - interval '2 minutes'),
  ('citroen-c5-2008', false, 'Voiture', 'Citroën', 'C5', 'Diesel 138 ch, boîte automatique',
   2008, 195600, 'Diesel', 'Automatique', null, 4390, false, false,
   'https://www.leboncoin.fr/ad/voitures/3325671442',
   'Citroën C5 diesel de 2008, 138 ch, avec boîte automatique. Une berline spacieuse et confortable, sur route comme sur autoroute, avec intérieur cuir crème et sièges avant chauffants. Contrôle technique valide. Rapport d’historique disponible.',
   array['Boîte de vitesses automatique', 'Intérieur cuir crème', 'Sièges avant chauffants', 'Sièges massants', 'Jantes alliage', 'Régulateur de vitesse', 'Limiteur de vitesse', 'Climatisation', 'Vitres électriques', 'Fermeture centralisée', 'Ordinateur de bord', 'Direction assistée'],
   '[["Mise en circulation","06/2008"],["Puissance","138 ch, 9 CV fiscaux"],["Type","Berline, 4 portes, 5 places"],["Contrôle technique","Valide"]]',
   '[["Propriétaires","3"],["Origine","Aucune importation détectée"],["Accidents","Aucun sinistre ni expertise lié à un accident dans les informations disponibles"],["Usage professionnel","Un usage professionnel a été détecté"]]', 'Selon le rapport Autoviza.',
   array['/photos/citroen-c5-2008-1.jpg', '/photos/citroen-c5-2008-2.jpg', '/photos/citroen-c5-2008-3.jpg', '/photos/citroen-c5-2008-4.jpg', '/photos/citroen-c5-2008-5.jpg', '/photos/citroen-c5-2008-6.jpg'],
   67, false, now() - interval '3 minutes'),
  ('renault-megane-estate-2011', false, 'Voiture', 'Renault', 'Mégane Estate', 'Diesel 110 ch, boîte manuelle',
   2011, 199100, 'Diesel', 'Manuelle', null, 3490, false, true,
   'https://www.leboncoin.fr/ad/voitures/3323320882',
   'Renault Mégane Estate diesel de 2011, noire, 110 ch, avec boîte manuelle 6 vitesses. Un break pratique, avec un grand coffre familial. Quatre pneus neufs, véhicule non-fumeur. Contrôle technique valide. Une expertise ou un sinistre figure dans l’historique : rapport disponible, contactez-nous pour en savoir plus.',
   array['Jantes aluminium', '4 pneus neufs', 'Grand coffre'],
   '[["Mise en circulation","07/2011"],["Rapports","6"],["Puissance","110 ch, 5 CV fiscaux"],["Type","Break, 5 portes, 5 places"],["Couleur","Noir"],["Contrôle technique","Valide"]]',
   '[["Propriétaires","2"],["Origine","Aucune importation détectée"],["Accidents","Une expertise ou un sinistre apparaît dans l’historique"],["Usage professionnel","Un usage professionnel a été détecté"]]', 'Selon le rapport Autoviza.',
   array['/photos/renault-megane-estate-2011-1.jpg', '/photos/renault-megane-estate-2011-2.jpg', '/photos/renault-megane-estate-2011-3.jpg', '/photos/renault-megane-estate-2011-4.jpg', '/photos/renault-megane-estate-2011-5.jpg', '/photos/renault-megane-estate-2011-6.jpg'],
   54, false, now() - interval '4 minutes'),
  ('peugeot-206-plus-2012', false, 'Voiture', 'Peugeot', '206+', 'Diesel 70 ch, boîte manuelle',
   2012, 190400, 'Diesel', 'Manuelle', null, 3390, false, false,
   'https://www.leboncoin.fr/ad/voitures/3336764296',
   'Peugeot 206+ diesel de 2012, grise, 70 ch, avec boîte manuelle. Une petite voiture économique et facile à stationner. Disques et plaquettes de frein changés, vidange effectuée, FAP remplacé par un professionnel. Contrôle technique valide. Une expertise ou un sinistre figure dans l’historique : rapport disponible, contactez-nous pour en savoir plus.',
   '{}',
   '[["Mise en circulation","11/2012"],["Puissance","70 ch, 4 CV fiscaux"],["Type","Berline, 5 portes, 5 places"],["Couleur","Gris"],["Contrôle technique","Valide"]]',
   '[["Propriétaires","2"],["Origine","Aucune importation détectée"],["Accidents","Une expertise ou un sinistre apparaît dans l’historique"],["Usage professionnel","Aucun détecté dans les informations disponibles"]]', 'Selon le rapport Autoviza.',
   array['/photos/peugeot-206-plus-2012-1.jpg', '/photos/peugeot-206-plus-2012-2.jpg', '/photos/peugeot-206-plus-2012-3.jpg', '/photos/peugeot-206-plus-2012-4.jpg', '/photos/peugeot-206-plus-2012-5.jpg', '/photos/peugeot-206-plus-2012-6.jpg', '/photos/peugeot-206-plus-2012-7.jpg'],
   50, false, now() - interval '5 minutes'),
  ('peugeot-308-sw-2009', false, 'Voiture', 'Peugeot', '308 SW', 'Diesel 110 ch, boîte manuelle',
   2009, 221500, 'Diesel', 'Manuelle', null, 2990, false, true,
   'https://www.leboncoin.fr/ad/voitures/3329420594',
   'Peugeot 308 SW diesel de 2009, 110 ch, avec boîte manuelle. Un break familial confortable, avec un habitacle spacieux et un grand coffre. Quelques rayures sur la carrosserie. Contrôle technique valide. Rapport d’historique disponible.',
   array['Jantes alliage', 'Grand coffre'],
   '[["Mise en circulation","02/2009"],["Puissance","110 ch, 6 CV fiscaux"],["Type","Break, 5 portes, 5 places"],["Contrôle technique","Valide"]]',
   '[["Propriétaires","2"],["Origine","Aucune importation détectée"],["Accidents","Aucun sinistre ni expertise lié à un accident dans les informations disponibles"],["Usage professionnel","Aucun détecté dans les informations disponibles"]]', 'Selon le rapport Autoviza.',
   array['/photos/peugeot-308-sw-2009-1.jpg', '/photos/peugeot-308-sw-2009-2.jpg', '/photos/peugeot-308-sw-2009-3.jpg', '/photos/peugeot-308-sw-2009-4.jpg', '/photos/peugeot-308-sw-2009-5.jpg', '/photos/peugeot-308-sw-2009-6.jpg'],
   63, false, now() - interval '6 minutes'),
  ('peugeot-streetzone-50-2022', false, 'Scooter', 'Peugeot', 'Streetzone 50', 'Scooter 50 cm³',
   2022, 5850, 'Essence', null, '50 cm³', 1100, true, false,
   'https://www.leboncoin.fr/ad/motos/3333538528',
   'Scooter Peugeot Streetzone 50 cm³ de 2022, noir, première main, 5 850 km. Pratique et économique pour les déplacements du quotidien, facile à conduire et à stationner. Bon état général, avec quelques traces d’utilisation normales pour son âge.',
   '{}',
   '[["Type","Scooter"],["Couleur","Noir"],["Contrôle technique","Valide"]]',
   '[["Propriétaires","Première main"],["Entretien","Réparations utiles déjà faites"]]', null,
   array['/photos/peugeot-streetzone-50-2022-1.jpg', '/photos/peugeot-streetzone-50-2022-2.jpg', '/photos/peugeot-streetzone-50-2022-3.jpg'],
   50, true, now() - interval '7 minutes');

notify pgrst, 'reload schema';

select 'Installation terminée' as resultat,
  (select count(*) from public.vehicules) as vehicules,
  (select count(*) from public.administrateurs) as administrateurs;

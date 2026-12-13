    -- Schéma initial PostgreSQL

--Festival et zones
CREATE TABLE festival (
  id SERIAL PRIMARY KEY,
  nom VARCHAR(255) NOT NULL UNIQUE,
  date_debut DATE NOT NULL,
  date_fin DATE NOT NULL,
  est_courant BOOLEAN NOT NULL DEFAULT FALSE,
  est_publie BOOLEAN NOT NULL DEFAULT FALSE,
  CHECK (date_fin >= date_debut)
);

-- un seul festival actif à la fois
CREATE UNIQUE INDEX uq_festival_courant
  ON festival (est_courant)
  WHERE est_courant = TRUE;

CREATE TABLE zone_tarifaire (
  id SERIAL PRIMARY KEY,
  festival_id INTEGER NOT NULL REFERENCES festival(id) ON DELETE RESTRICT,
  nom VARCHAR(255) NOT NULL,
  nb_tables_total INTEGER NOT NULL CHECK (nb_tables_total > 0),
  surface_m2_par_table NUMERIC(6,2) NOT NULL DEFAULT 4.00 CHECK (surface_m2_par_table > 0),
  prix_table_centimes INTEGER NOT NULL CHECK (prix_table_centimes >= 0),
  prix_m2_centimes INTEGER NOT NULL CHECK (prix_m2_centimes >= 0),
  UNIQUE (festival_id, nom)
);

CREATE TABLE zone_plan (
  id SERIAL PRIMARY KEY,
  festival_id INTEGER NOT NULL REFERENCES festival(id) ON DELETE RESTRICT,
  zone_tarifaire_id INTEGER NOT NULL REFERENCES zone_tarifaire(id) ON DELETE RESTRICT,
  nom VARCHAR(255) NOT NULL,
  nb_tables_total INTEGER NOT NULL CHECK (nb_tables_total >= 0),
  UNIQUE (festival_id, nom)
);

--Editeurs / Exposants / Contacts
CREATE TABLE editeur (
  id SERIAL PRIMARY KEY,
  nom VARCHAR(255) NOT NULL,
  logo_url TEXT
);

CREATE TABLE exposant (
  id SERIAL PRIMARY KEY,
  editeur_id INTEGER UNIQUE REFERENCES editeur(id) ON DELETE SET NULL,
  nom VARCHAR(255) NOT NULL,
  adresse_facturation TEXT,
  est_facturable BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE contact (
  id SERIAL PRIMARY KEY,
  exposant_id INTEGER NOT NULL REFERENCES exposant(id) ON DELETE CASCADE,
  nom VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  telephone VARCHAR(50),
  est_principal BOOLEAN NOT NULL DEFAULT FALSE
);

--Workflow commercial
CREATE TABLE suivi_workflow (
  id SERIAL PRIMARY KEY,
  festival_id INTEGER NOT NULL REFERENCES festival(id) ON DELETE RESTRICT,
  exposant_id INTEGER NOT NULL REFERENCES exposant(id) ON DELETE RESTRICT,
  statut_workflow VARCHAR(30) NOT NULL DEFAULT 'PAS_CONTACTE'
    CHECK (statut_workflow IN (
      'PAS_CONTACTE',
      'CONTACTE',
      'EN_DISCUSSION',
      'SERA_ABSENT',
      'CONSIDERE_ABSENT',
      'PRESENT',
      'FACTURE',
      'FACTURE_PAYEE'
    )),
  date_dernier_contact TIMESTAMPTZ,
  notes_internes TEXT,
  UNIQUE (festival_id, exposant_id)
);

CREATE TABLE historique_contact (
  id SERIAL PRIMARY KEY,
  suivi_workflow_id INTEGER NOT NULL REFERENCES suivi_workflow(id) ON DELETE CASCADE,
  date_contact TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

--Réservations et remises
CREATE TABLE reservation (
  id SERIAL PRIMARY KEY,
  festival_id INTEGER NOT NULL REFERENCES festival(id) ON DELETE RESTRICT,
  exposant_id INTEGER NOT NULL REFERENCES exposant(id) ON DELETE RESTRICT,
  statut_reservation VARCHAR(30) NOT NULL DEFAULT 'BROUILLON'
    CHECK (statut_reservation IN ('BROUILLON', 'CONFIRMEE', 'ANNULEE')),
  notes_commerciales TEXT,
  exposant_anime_jeux BOOLEAN NOT NULL DEFAULT TRUE,
  statut_liste_jeux VARCHAR(30) NOT NULL DEFAULT 'NON_DEMANDEE'
    CHECK (statut_liste_jeux IN ('NON_DEMANDEE', 'DEMANDEE', 'OBTENUE', 'JEUX_RECUS')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE reservation_zone_tarifaire (
  reservation_id INTEGER NOT NULL REFERENCES reservation(id) ON DELETE CASCADE,
  zone_tarifaire_id INTEGER NOT NULL REFERENCES zone_tarifaire(id) ON DELETE RESTRICT,
  nb_tables_reservees INTEGER NOT NULL DEFAULT 0 CHECK (nb_tables_reservees >= 0),
  surface_m2_reservee NUMERIC(6,2) NOT NULL DEFAULT 0 CHECK (surface_m2_reservee >= 0),
  nb_prises_electriques INTEGER NOT NULL DEFAULT 0 CHECK (nb_prises_electriques >= 0),
  PRIMARY KEY (reservation_id, zone_tarifaire_id)
);

CREATE TABLE remise (
  id SERIAL PRIMARY KEY,
  reservation_id INTEGER NOT NULL REFERENCES reservation(id) ON DELETE CASCADE,
  zone_tarifaire_id INTEGER REFERENCES zone_tarifaire(id) ON DELETE RESTRICT,
  type_remise VARCHAR(30) NOT NULL
    CHECK (type_remise IN ('MONTANT_FIXE', 'PRIX_TABLE', 'TABLES_OFFERTES', 'SURFACE_OFFERTE')),
  montant_centimes INTEGER CHECK (montant_centimes >= 0),
  remise_prix_table_centimes INTEGER CHECK (remise_prix_table_centimes >= 0),
  nb_tables_offertes INTEGER CHECK (nb_tables_offertes >= 0),
  surface_m2_offerte NUMERIC(6,2) CHECK (surface_m2_offerte >= 0)
);

-- Catalogue jeux et placement
CREATE TABLE type_jeu (
  id SERIAL PRIMARY KEY,
  libelle VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE jeu (
  id SERIAL PRIMARY KEY,
  editeur_id INTEGER NOT NULL REFERENCES editeur(id) ON DELETE RESTRICT,
  type_jeu_id INTEGER NOT NULL REFERENCES type_jeu(id) ON DELETE RESTRICT,
  nom VARCHAR(255) NOT NULL,
  age_min INTEGER CHECK (age_min >= 0),
  age_max INTEGER CHECK (age_max >= 0),
  nb_joueurs_min INTEGER CHECK (nb_joueurs_min >= 0),
  nb_joueurs_max INTEGER CHECK (nb_joueurs_max >= 0),
  duree_minutes INTEGER CHECK (duree_minutes >= 0),
  prototype BOOLEAN NOT NULL DEFAULT FALSE,
  theme VARCHAR(255),
  description TEXT,
  notice_url TEXT,
  image_url TEXT,
  video_regle_url TEXT
);

CREATE TABLE mecanisme (
  id SERIAL PRIMARY KEY,
  nom VARCHAR(150) NOT NULL UNIQUE
);

CREATE TABLE auteur (
  id SERIAL PRIMARY KEY,
  nom VARCHAR(255) NOT NULL UNIQUE
);

CREATE TABLE jeu_mecanisme (
  jeu_id INTEGER NOT NULL REFERENCES jeu(id) ON DELETE CASCADE,
  mecanisme_id INTEGER NOT NULL REFERENCES mecanisme(id) ON DELETE CASCADE,
  PRIMARY KEY (jeu_id, mecanisme_id)
);

CREATE TABLE jeu_auteur (
  jeu_id INTEGER NOT NULL REFERENCES jeu(id) ON DELETE CASCADE,
  auteur_id INTEGER NOT NULL REFERENCES auteur(id) ON DELETE CASCADE,
  PRIMARY KEY (jeu_id, auteur_id)
);

CREATE TABLE reservation_jeu (
  id SERIAL PRIMARY KEY,
  reservation_id INTEGER NOT NULL REFERENCES reservation(id) ON DELETE CASCADE,
  jeu_id INTEGER NOT NULL REFERENCES jeu(id) ON DELETE RESTRICT,
  zone_plan_id INTEGER REFERENCES zone_plan(id) ON DELETE RESTRICT,
  nb_exemplaires INTEGER NOT NULL DEFAULT 1 CHECK (nb_exemplaires > 0),
  nb_tables_allouees NUMERIC(6,2) NOT NULL DEFAULT 1.00 CHECK (nb_tables_allouees > 0)
);

-- séquences atomiques pour l'unicité des numéros en accès concurrent
CREATE SEQUENCE facture_numero_seq START 1;
CREATE SEQUENCE avoir_numero_seq START 1;

CREATE TABLE facture (
  id SERIAL PRIMARY KEY,
  reservation_id INTEGER NOT NULL REFERENCES reservation(id) ON DELETE RESTRICT,
  numero_facture VARCHAR(50) NOT NULL UNIQUE,
  statut_facture VARCHAR(30) NOT NULL DEFAULT 'EMISE'
    CHECK (statut_facture IN (
      'EMISE',
      'PAYEE_PARTIELLEMENT',
      'PAYEE',
      'ANNULEE',
      'REMBOURSEE_PARTIELLEMENT',
      'REMBOURSEE'
    )),
  taux_tva NUMERIC(5,2) NOT NULL DEFAULT 0.00 CHECK (taux_tva >= 0),
  montant_ht_centimes INTEGER NOT NULL CHECK (montant_ht_centimes >= 0),
  montant_tva_centimes INTEGER NOT NULL DEFAULT 0 CHECK (montant_tva_centimes >= 0),
  montant_ttc_centimes INTEGER NOT NULL CHECK (montant_ttc_centimes >= 0),
  date_emission TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE ligne_facture (
  id SERIAL PRIMARY KEY,
  facture_id INTEGER NOT NULL REFERENCES facture(id) ON DELETE RESTRICT,
  zone_tarifaire VARCHAR(255) NOT NULL,
  nb_tables INTEGER NOT NULL DEFAULT 0 CHECK (nb_tables >= 0),
  surface_m2 NUMERIC(6,2) NOT NULL DEFAULT 0 CHECK (surface_m2 >= 0),
  prix_table_centimes INTEGER NOT NULL CHECK (prix_table_centimes >= 0),
  prix_m2_centimes INTEGER NOT NULL CHECK (prix_m2_centimes >= 0),
  montant_remise_centimes INTEGER NOT NULL DEFAULT 0 CHECK (montant_remise_centimes >= 0),
  montant_ligne_centimes INTEGER NOT NULL CHECK (montant_ligne_centimes >= 0)
);

CREATE TABLE paiement (
  id SERIAL PRIMARY KEY,
  facture_id INTEGER NOT NULL REFERENCES facture(id) ON DELETE RESTRICT,
  montant_centimes INTEGER NOT NULL CHECK (montant_centimes > 0),
  date_paiement DATE NOT NULL,
  moyen_paiement VARCHAR(30) NOT NULL
    CHECK (moyen_paiement IN ('VIREMENT', 'CHEQUE', 'ESPECES', 'AUTRE'))
);

CREATE TABLE avoir (
  id SERIAL PRIMARY KEY,
  facture_id INTEGER NOT NULL REFERENCES facture(id) ON DELETE RESTRICT,
  numero_avoir VARCHAR(50) NOT NULL UNIQUE,
  montant_centimes INTEGER NOT NULL CHECK (montant_centimes > 0),
  date_emission TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE remboursement (
  id SERIAL PRIMARY KEY,
  paiement_id INTEGER NOT NULL REFERENCES paiement(id) ON DELETE RESTRICT,
  montant_centimes INTEGER NOT NULL CHECK (montant_centimes > 0),
  date_remboursement DATE NOT NULL
);

--Utilisateurs, Sécurité et Audit
CREATE TABLE utilisateur (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  mot_de_passe_hash TEXT NOT NULL,
  niveau_role SMALLINT NOT NULL CHECK (niveau_role BETWEEN 1 AND 5),
  est_tresorier BOOLEAN NOT NULL DEFAULT FALSE,
  est_actif BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE refresh_token (
  id SERIAL PRIMARY KEY,
  utilisateur_id INTEGER NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
  empreinte_hash VARCHAR(64) NOT NULL UNIQUE,
  famille UUID NOT NULL,
  date_expiration TIMESTAMPTZ NOT NULL,
  date_utilisation TIMESTAMPTZ,
  date_revocation TIMESTAMPTZ
);

CREATE TABLE password_reset_token (
  id SERIAL PRIMARY KEY,
  utilisateur_id INTEGER NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
  empreinte_hash VARCHAR(64) NOT NULL UNIQUE,
  date_expiration TIMESTAMPTZ NOT NULL,
  date_utilisation TIMESTAMPTZ
);

CREATE TABLE journal_audit (
  id SERIAL PRIMARY KEY,
  utilisateur_id INTEGER REFERENCES utilisateur(id) ON DELETE SET NULL,
  action VARCHAR(50) NOT NULL,
  entite VARCHAR(100) NOT NULL,
  entite_id INTEGER,
  date_action TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_zone_tarifaire_festival ON zone_tarifaire(festival_id);
CREATE INDEX idx_zone_plan_festival ON zone_plan(festival_id);
CREATE INDEX idx_zone_plan_zone_tarifaire ON zone_plan(zone_tarifaire_id);
CREATE INDEX idx_editeur_nom ON editeur(nom);
CREATE INDEX idx_exposant_nom ON exposant(nom);
CREATE INDEX idx_contact_exposant ON contact(exposant_id);
CREATE INDEX idx_suivi_festival_statut ON suivi_workflow(festival_id, statut_workflow);
CREATE INDEX idx_suivi_exposant ON suivi_workflow(exposant_id);
CREATE INDEX idx_hist_contact_suivi ON historique_contact(suivi_workflow_id);
CREATE INDEX idx_reservation_festival_statut ON reservation(festival_id, statut_reservation);
CREATE INDEX idx_reservation_exposant ON reservation(exposant_id);
CREATE INDEX idx_rzt_zone_tarifaire ON reservation_zone_tarifaire(zone_tarifaire_id);
CREATE INDEX idx_remise_reservation ON remise(reservation_id);
CREATE INDEX idx_remise_zone_tarifaire ON remise(zone_tarifaire_id);
CREATE INDEX idx_jeu_nom ON jeu(nom);
CREATE INDEX idx_jeu_editeur ON jeu(editeur_id);
CREATE INDEX idx_jeu_type ON jeu(type_jeu_id);
CREATE INDEX idx_rj_reservation ON reservation_jeu(reservation_id);
CREATE INDEX idx_rj_jeu ON reservation_jeu(jeu_id);
CREATE INDEX idx_rj_zone_plan ON reservation_jeu(zone_plan_id);
CREATE INDEX idx_facture_reservation ON facture(reservation_id);
CREATE INDEX idx_ligne_facture_facture ON ligne_facture(facture_id);
CREATE INDEX idx_paiement_facture ON paiement(facture_id);
CREATE INDEX idx_avoir_facture ON avoir(facture_id);
CREATE INDEX idx_remboursement_paiement ON remboursement(paiement_id);
CREATE INDEX idx_refresh_token_user ON refresh_token(utilisateur_id);
CREATE INDEX idx_reset_token_user ON password_reset_token(utilisateur_id);
CREATE INDEX idx_audit_user ON journal_audit(utilisateur_id);
CREATE INDEX idx_audit_entite ON journal_audit(entite, entite_id);
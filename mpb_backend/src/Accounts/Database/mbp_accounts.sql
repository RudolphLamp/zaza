--
-- PostgreSQL database dump
--

\restrict VuoUYolChaxXA1id4C6L0dywCeAYFcXZComZPDk91HW5saTp1dwfVTyQwift9YI

-- Dumped from database version 14.21 (Homebrew)
-- Dumped by pg_dump version 14.21 (Homebrew)

-- Started on 2026-02-26 23:39:14 SAST

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 4 (class 2615 OID 16590)
-- Name: mpb_accounts; Type: SCHEMA; Schema: -; Owner: kutlwanotau
--

CREATE SCHEMA mpb_accounts;


ALTER SCHEMA mpb_accounts OWNER TO kutlwanotau;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 218 (class 1259 OID 16574)
-- Name: billing_disputes; Type: TABLE; Schema: mpb_accounts; Owner: kutlwanotau
--

CREATE TABLE mpb_accounts.billing_disputes (
    dispute_id integer NOT NULL,
    account_id integer NOT NULL,
    month date NOT NULL,
    reason character varying(100) NOT NULL,
    description text,
    status character varying(20) DEFAULT 'SUBMITTED'::character varying,
    submitted_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT billing_disputes_status_check CHECK (((status)::text = ANY ((ARRAY['SUBMITTED'::character varying, 'UNDER_REVIEW'::character varying, 'RESOLVED'::character varying])::text[])))
);


ALTER TABLE mpb_accounts.billing_disputes OWNER TO kutlwanotau;

--
-- TOC entry 217 (class 1259 OID 16573)
-- Name: billing_disputes_dispute_id_seq; Type: SEQUENCE; Schema: mpb_accounts; Owner: kutlwanotau
--

CREATE SEQUENCE mpb_accounts.billing_disputes_dispute_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE mpb_accounts.billing_disputes_dispute_id_seq OWNER TO kutlwanotau;

--
-- TOC entry 3867 (class 0 OID 0)
-- Dependencies: 217
-- Name: billing_disputes_dispute_id_seq; Type: SEQUENCE OWNED BY; Schema: mpb_accounts; Owner: kutlwanotau
--

ALTER SEQUENCE mpb_accounts.billing_disputes_dispute_id_seq OWNED BY mpb_accounts.billing_disputes.dispute_id;


--
-- TOC entry 213 (class 1259 OID 16533)
-- Name: municipal_accounts; Type: TABLE; Schema: mpb_accounts; Owner: kutlwanotau
--

CREATE TABLE mpb_accounts.municipal_accounts (
    account_id integer NOT NULL,
    user_id integer NOT NULL,
    property_address character varying(255) NOT NULL,
    account_number character varying(50) NOT NULL,
    water_due numeric(10,2) DEFAULT 0.00,
    electricity_due numeric(10,2) DEFAULT 0.00,
    rates_taxes_due numeric(10,2) DEFAULT 0.00,
    arrears numeric(10,2) DEFAULT 0.00,
    interest numeric(10,2) DEFAULT 0.00,
    adjustments numeric(10,2) DEFAULT 0.00,
    balance numeric(10,2) DEFAULT 0.00,
    due_date date,
    last_payment_date date,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE mpb_accounts.municipal_accounts OWNER TO kutlwanotau;

--
-- TOC entry 212 (class 1259 OID 16532)
-- Name: municipal_accounts_account_id_seq; Type: SEQUENCE; Schema: mpb_accounts; Owner: kutlwanotau
--

CREATE SEQUENCE mpb_accounts.municipal_accounts_account_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE mpb_accounts.municipal_accounts_account_id_seq OWNER TO kutlwanotau;

--
-- TOC entry 3868 (class 0 OID 0)
-- Dependencies: 212
-- Name: municipal_accounts_account_id_seq; Type: SEQUENCE OWNED BY; Schema: mpb_accounts; Owner: kutlwanotau
--

ALTER SEQUENCE mpb_accounts.municipal_accounts_account_id_seq OWNED BY mpb_accounts.municipal_accounts.account_id;


--
-- TOC entry 216 (class 1259 OID 16556)
-- Name: payments; Type: TABLE; Schema: mpb_accounts; Owner: kutlwanotau
--

CREATE TABLE mpb_accounts.payments (
    payment_id integer NOT NULL,
    account_id integer NOT NULL,
    amount numeric(10,2) NOT NULL,
    payment_date timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    payment_method character varying(50),
    status character varying(20) DEFAULT 'SUCCESS'::character varying NOT NULL,
    receipt_number integer NOT NULL,
    CONSTRAINT payments_status_check CHECK (((status)::text = ANY ((ARRAY['SUCCESS'::character varying, 'FAILED'::character varying])::text[])))
);


ALTER TABLE mpb_accounts.payments OWNER TO kutlwanotau;

--
-- TOC entry 214 (class 1259 OID 16554)
-- Name: payments_payment_id_seq; Type: SEQUENCE; Schema: mpb_accounts; Owner: kutlwanotau
--

CREATE SEQUENCE mpb_accounts.payments_payment_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE mpb_accounts.payments_payment_id_seq OWNER TO kutlwanotau;

--
-- TOC entry 3869 (class 0 OID 0)
-- Dependencies: 214
-- Name: payments_payment_id_seq; Type: SEQUENCE OWNED BY; Schema: mpb_accounts; Owner: kutlwanotau
--

ALTER SEQUENCE mpb_accounts.payments_payment_id_seq OWNED BY mpb_accounts.payments.payment_id;


--
-- TOC entry 215 (class 1259 OID 16555)
-- Name: payments_receipt_number_seq; Type: SEQUENCE; Schema: mpb_accounts; Owner: kutlwanotau
--

CREATE SEQUENCE mpb_accounts.payments_receipt_number_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE mpb_accounts.payments_receipt_number_seq OWNER TO kutlwanotau;

--
-- TOC entry 3870 (class 0 OID 0)
-- Dependencies: 215
-- Name: payments_receipt_number_seq; Type: SEQUENCE OWNED BY; Schema: mpb_accounts; Owner: kutlwanotau
--

ALTER SEQUENCE mpb_accounts.payments_receipt_number_seq OWNED BY mpb_accounts.payments.receipt_number;


--
-- TOC entry 211 (class 1259 OID 16523)
-- Name: users; Type: TABLE; Schema: mpb_accounts; Owner: kutlwanotau
--

CREATE TABLE mpb_accounts.users (
    user_id integer NOT NULL,
    first_name character varying(50) NOT NULL,
    last_name character varying(50) NOT NULL,
    email character varying(100) NOT NULL,
    phone character varying(20),
    password_hash character varying(255) NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE mpb_accounts.users OWNER TO kutlwanotau;

--
-- TOC entry 210 (class 1259 OID 16522)
-- Name: users_user_id_seq; Type: SEQUENCE; Schema: mpb_accounts; Owner: kutlwanotau
--

CREATE SEQUENCE mpb_accounts.users_user_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE mpb_accounts.users_user_id_seq OWNER TO kutlwanotau;

--
-- TOC entry 3871 (class 0 OID 0)
-- Dependencies: 210
-- Name: users_user_id_seq; Type: SEQUENCE OWNED BY; Schema: mpb_accounts; Owner: kutlwanotau
--

ALTER SEQUENCE mpb_accounts.users_user_id_seq OWNED BY mpb_accounts.users.user_id;


--
-- TOC entry 3693 (class 2604 OID 16577)
-- Name: billing_disputes dispute_id; Type: DEFAULT; Schema: mpb_accounts; Owner: kutlwanotau
--

ALTER TABLE ONLY mpb_accounts.billing_disputes ALTER COLUMN dispute_id SET DEFAULT nextval('mpb_accounts.billing_disputes_dispute_id_seq'::regclass);


--
-- TOC entry 3679 (class 2604 OID 16536)
-- Name: municipal_accounts account_id; Type: DEFAULT; Schema: mpb_accounts; Owner: kutlwanotau
--

ALTER TABLE ONLY mpb_accounts.municipal_accounts ALTER COLUMN account_id SET DEFAULT nextval('mpb_accounts.municipal_accounts_account_id_seq'::regclass);


--
-- TOC entry 3688 (class 2604 OID 16559)
-- Name: payments payment_id; Type: DEFAULT; Schema: mpb_accounts; Owner: kutlwanotau
--

ALTER TABLE ONLY mpb_accounts.payments ALTER COLUMN payment_id SET DEFAULT nextval('mpb_accounts.payments_payment_id_seq'::regclass);


--
-- TOC entry 3691 (class 2604 OID 16562)
-- Name: payments receipt_number; Type: DEFAULT; Schema: mpb_accounts; Owner: kutlwanotau
--

ALTER TABLE ONLY mpb_accounts.payments ALTER COLUMN receipt_number SET DEFAULT nextval('mpb_accounts.payments_receipt_number_seq'::regclass);


--
-- TOC entry 3677 (class 2604 OID 16526)
-- Name: users user_id; Type: DEFAULT; Schema: mpb_accounts; Owner: kutlwanotau
--

ALTER TABLE ONLY mpb_accounts.users ALTER COLUMN user_id SET DEFAULT nextval('mpb_accounts.users_user_id_seq'::regclass);


--
-- TOC entry 3861 (class 0 OID 16574)
-- Dependencies: 218
-- Data for Name: billing_disputes; Type: TABLE DATA; Schema: mpb_accounts; Owner: kutlwanotau
--

INSERT INTO mpb_accounts.billing_disputes VALUES (1, 1, '2026-02-01', 'Overcharge', 'Water bill seems too high', 'SUBMITTED', '2026-02-26 23:26:54.316632');
INSERT INTO mpb_accounts.billing_disputes VALUES (2, 2, '2026-01-01', 'Incorrect billing', 'Electricity billed twice', 'UNDER_REVIEW', '2026-02-26 23:26:54.316632');
INSERT INTO mpb_accounts.billing_disputes VALUES (3, 3, '2026-02-01', 'Arrears dispute', 'Rates & taxes calculation incorrect', 'RESOLVED', '2026-02-26 23:26:54.316632');


--
-- TOC entry 3856 (class 0 OID 16533)
-- Dependencies: 213
-- Data for Name: municipal_accounts; Type: TABLE DATA; Schema: mpb_accounts; Owner: kutlwanotau
--

INSERT INTO mpb_accounts.municipal_accounts VALUES (1, 1, '123 Main Street, Pretoria', 'ACC-1001', 500.00, 700.00, 200.00, 50.00, 30.00, 20.00, 1500.00, '2026-03-15', '2026-02-15', '2026-02-26 23:26:37.413173');
INSERT INTO mpb_accounts.municipal_accounts VALUES (2, 2, '456 Rose Avenue, Johannesburg', 'ACC-1002', 800.00, 1000.50, 400.00, 50.00, 30.00, 20.00, 2300.50, '2026-03-20', '2026-02-20', '2026-02-26 23:26:37.413173');
INSERT INTO mpb_accounts.municipal_accounts VALUES (3, 3, '789 Oak Drive, Cape Town', 'ACC-1003', 400.00, 500.75, 200.00, 50.00, 20.00, 30.00, 1200.75, '2026-03-18', '2026-02-18', '2026-02-26 23:26:37.413173');


--
-- TOC entry 3859 (class 0 OID 16556)
-- Dependencies: 216
-- Data for Name: payments; Type: TABLE DATA; Schema: mpb_accounts; Owner: kutlwanotau
--

INSERT INTO mpb_accounts.payments VALUES (1, 1, 500.00, '2026-02-26 23:26:45.96244', 'Card', 'SUCCESS', 1);
INSERT INTO mpb_accounts.payments VALUES (2, 1, 1000.00, '2026-02-26 23:26:45.96244', 'EFT', 'SUCCESS', 2);
INSERT INTO mpb_accounts.payments VALUES (3, 2, 2300.50, '2026-02-26 23:26:45.96244', 'Card', 'SUCCESS', 3);
INSERT INTO mpb_accounts.payments VALUES (4, 3, 600.00, '2026-02-26 23:26:45.96244', 'Wallet', 'SUCCESS', 4);
INSERT INTO mpb_accounts.payments VALUES (5, 3, 600.75, '2026-02-26 23:26:45.96244', 'Card', 'SUCCESS', 5);


--
-- TOC entry 3854 (class 0 OID 16523)
-- Dependencies: 211
-- Data for Name: users; Type: TABLE DATA; Schema: mpb_accounts; Owner: kutlwanotau
--

INSERT INTO mpb_accounts.users VALUES (1, 'Kutlwano', 'Tau', 'kutlwano@example.com', '0821234567', 'hashed_pw1', '2026-02-26 23:26:29.290662');
INSERT INTO mpb_accounts.users VALUES (2, 'Nomsa', 'Dlamini', 'nomsa@example.com', '0812345678', 'hashed_pw2', '2026-02-26 23:26:29.290662');
INSERT INTO mpb_accounts.users VALUES (3, 'Thabo', 'Mokoena', 'thabo@example.com', '0833456789', 'hashed_pw3', '2026-02-26 23:26:29.290662');


--
-- TOC entry 3872 (class 0 OID 0)
-- Dependencies: 217
-- Name: billing_disputes_dispute_id_seq; Type: SEQUENCE SET; Schema: mpb_accounts; Owner: kutlwanotau
--

SELECT pg_catalog.setval('mpb_accounts.billing_disputes_dispute_id_seq', 3, true);


--
-- TOC entry 3873 (class 0 OID 0)
-- Dependencies: 212
-- Name: municipal_accounts_account_id_seq; Type: SEQUENCE SET; Schema: mpb_accounts; Owner: kutlwanotau
--

SELECT pg_catalog.setval('mpb_accounts.municipal_accounts_account_id_seq', 3, true);


--
-- TOC entry 3874 (class 0 OID 0)
-- Dependencies: 214
-- Name: payments_payment_id_seq; Type: SEQUENCE SET; Schema: mpb_accounts; Owner: kutlwanotau
--

SELECT pg_catalog.setval('mpb_accounts.payments_payment_id_seq', 5, true);


--
-- TOC entry 3875 (class 0 OID 0)
-- Dependencies: 215
-- Name: payments_receipt_number_seq; Type: SEQUENCE SET; Schema: mpb_accounts; Owner: kutlwanotau
--

SELECT pg_catalog.setval('mpb_accounts.payments_receipt_number_seq', 5, true);


--
-- TOC entry 3876 (class 0 OID 0)
-- Dependencies: 210
-- Name: users_user_id_seq; Type: SEQUENCE SET; Schema: mpb_accounts; Owner: kutlwanotau
--

SELECT pg_catalog.setval('mpb_accounts.users_user_id_seq', 3, true);


--
-- TOC entry 3710 (class 2606 OID 16584)
-- Name: billing_disputes billing_disputes_pkey; Type: CONSTRAINT; Schema: mpb_accounts; Owner: kutlwanotau
--

ALTER TABLE ONLY mpb_accounts.billing_disputes
    ADD CONSTRAINT billing_disputes_pkey PRIMARY KEY (dispute_id);


--
-- TOC entry 3702 (class 2606 OID 16548)
-- Name: municipal_accounts municipal_accounts_account_number_key; Type: CONSTRAINT; Schema: mpb_accounts; Owner: kutlwanotau
--

ALTER TABLE ONLY mpb_accounts.municipal_accounts
    ADD CONSTRAINT municipal_accounts_account_number_key UNIQUE (account_number);


--
-- TOC entry 3704 (class 2606 OID 16546)
-- Name: municipal_accounts municipal_accounts_pkey; Type: CONSTRAINT; Schema: mpb_accounts; Owner: kutlwanotau
--

ALTER TABLE ONLY mpb_accounts.municipal_accounts
    ADD CONSTRAINT municipal_accounts_pkey PRIMARY KEY (account_id);


--
-- TOC entry 3706 (class 2606 OID 16565)
-- Name: payments payments_pkey; Type: CONSTRAINT; Schema: mpb_accounts; Owner: kutlwanotau
--

ALTER TABLE ONLY mpb_accounts.payments
    ADD CONSTRAINT payments_pkey PRIMARY KEY (payment_id);


--
-- TOC entry 3708 (class 2606 OID 16567)
-- Name: payments payments_receipt_number_key; Type: CONSTRAINT; Schema: mpb_accounts; Owner: kutlwanotau
--

ALTER TABLE ONLY mpb_accounts.payments
    ADD CONSTRAINT payments_receipt_number_key UNIQUE (receipt_number);


--
-- TOC entry 3698 (class 2606 OID 16531)
-- Name: users users_email_key; Type: CONSTRAINT; Schema: mpb_accounts; Owner: kutlwanotau
--

ALTER TABLE ONLY mpb_accounts.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- TOC entry 3700 (class 2606 OID 16529)
-- Name: users users_pkey; Type: CONSTRAINT; Schema: mpb_accounts; Owner: kutlwanotau
--

ALTER TABLE ONLY mpb_accounts.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (user_id);


--
-- TOC entry 3713 (class 2606 OID 16585)
-- Name: billing_disputes billing_disputes_account_id_fkey; Type: FK CONSTRAINT; Schema: mpb_accounts; Owner: kutlwanotau
--

ALTER TABLE ONLY mpb_accounts.billing_disputes
    ADD CONSTRAINT billing_disputes_account_id_fkey FOREIGN KEY (account_id) REFERENCES mpb_accounts.municipal_accounts(account_id) ON DELETE CASCADE;


--
-- TOC entry 3711 (class 2606 OID 16549)
-- Name: municipal_accounts municipal_accounts_user_id_fkey; Type: FK CONSTRAINT; Schema: mpb_accounts; Owner: kutlwanotau
--

ALTER TABLE ONLY mpb_accounts.municipal_accounts
    ADD CONSTRAINT municipal_accounts_user_id_fkey FOREIGN KEY (user_id) REFERENCES mpb_accounts.users(user_id) ON DELETE CASCADE;


--
-- TOC entry 3712 (class 2606 OID 16568)
-- Name: payments payments_account_id_fkey; Type: FK CONSTRAINT; Schema: mpb_accounts; Owner: kutlwanotau
--

ALTER TABLE ONLY mpb_accounts.payments
    ADD CONSTRAINT payments_account_id_fkey FOREIGN KEY (account_id) REFERENCES mpb_accounts.municipal_accounts(account_id) ON DELETE CASCADE;


-- Completed on 2026-02-26 23:39:15 SAST

--
-- PostgreSQL database dump complete
--

\unrestrict VuoUYolChaxXA1id4C6L0dywCeAYFcXZComZPDk91HW5saTp1dwfVTyQwift9YI


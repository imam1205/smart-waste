-- phpMyAdmin SQL Dump
-- version 5.2.1deb3
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Waktu pembuatan: 09 Agu 2026 pada 09.39
-- Versi server: 8.0.46-0ubuntu0.24.04.2
-- Versi PHP: 8.3.6

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `smart_waste`
--

-- --------------------------------------------------------

--
-- Struktur dari tabel `clustering_log`
--

CREATE TABLE `clustering_log` (
  `id` int NOT NULL,
  `k_optimal` int NOT NULL,
  `total_data_points` int NOT NULL,
  `silhouette_score_avg` float NOT NULL,
  `inertia` float DEFAULT NULL,
  `execution_time` float DEFAULT NULL,
  `status` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `error_message` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime DEFAULT (now())
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `cluster_centroid`
--

CREATE TABLE `cluster_centroid` (
  `id` int NOT NULL,
  `cluster_label` int NOT NULL,
  `cluster_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `centroid_volume` float NOT NULL,
  `centroid_frekuensi` float NOT NULL,
  `centroid_waktu` float NOT NULL,
  `centroid_reward` float NOT NULL,
  `jumlah_member` int DEFAULT NULL,
  `rata_silhouette` float DEFAULT NULL,
  `deskripsi` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `rekomendasi` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime DEFAULT (now()),
  `updated_at` datetime DEFAULT (now())
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `cluster_result`
--

CREATE TABLE `cluster_result` (
  `id` int NOT NULL,
  `id_pelanggan` bigint NOT NULL,
  `total_volume_setoran` float NOT NULL,
  `frekuensi_setoran` int NOT NULL,
  `waktu_rata_rata` float DEFAULT NULL,
  `total_reward` float NOT NULL,
  `cluster_label` int NOT NULL,
  `cluster_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `silhouette_score` float DEFAULT NULL,
  `distance_to_centroid` float DEFAULT NULL,
  `created_at` datetime DEFAULT (now()),
  `updated_at` datetime DEFAULT (now())
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `devices`
--

CREATE TABLE `devices` (
  `id` int NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `location` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `current_weight` float DEFAULT NULL,
  `capacity` float DEFAULT NULL,
  `status` enum('normal','penuh','perlu_ganti') COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_updated` datetime DEFAULT (now()),
  `created_at` datetime DEFAULT (now())
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `devices`
--

INSERT INTO `devices` (`id`, `name`, `location`, `current_weight`, `capacity`, `status`, `last_updated`, `created_at`) VALUES
(1, 'Perangkat Utama', 'Lokasi Default', 0, 16000, 'normal', '2026-06-13 02:43:06', '2026-06-13 02:43:06');

-- --------------------------------------------------------

--
-- Struktur dari tabel `harga_minyak`
--

CREATE TABLE `harga_minyak` (
  `id_harga_minyak` int NOT NULL,
  `harga_minyak` float NOT NULL COMMENT 'Harga minyak per satuan'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `harga_minyak`
--

INSERT INTO `harga_minyak` (`id_harga_minyak`, `harga_minyak`) VALUES
(1, 6000);

-- --------------------------------------------------------

--
-- Struktur dari tabel `pelanggan`
--

CREATE TABLE `pelanggan` (
  `id_pelanggan` bigint NOT NULL,
  `nm_pelanggan` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nik_ktp` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `hp` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `alamat_ktp` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `pelanggan`
--

INSERT INTO `pelanggan` (`id_pelanggan`, `nm_pelanggan`, `nik_ktp`, `hp`, `alamat_ktp`) VALUES
(111, 'Nur Hartono', '3271351708982199', '087872816684', 'Jl. Bangbarung Raya No. 73, Kel. Tegalgundil, Kec. Bogor Utara, Kota Bogor'),
(112, 'Joko Hartono', '3201220612844216', '085611890348', 'Jl. KH. Soleh Iskandar No. 50, Kel. Kedunghalang, Kec. Bogor Utara, Kota Bogor'),
(113, 'Dwi Handayani', '3201122011986644', '085279159799', 'Jl. Bangbarung Raya No. 76, Kel. Tegalgundil, Kec. Bogor Utara, Kota Bogor'),
(114, 'Nana Utami', '3271070603855302', '085710916723', 'Jl. Bangbarung Raya No. 23, Kel. Tegalgundil, Kec. Bogor Utara, Kota Bogor'),
(115, 'Puji Puspitasari', '3201292505804948', '087786890296', 'Jl. KH. Soleh Iskandar No. 99, Kel. Kedunghalang, Kec. Bogor Utara, Kota Bogor'),
(116, 'Neni Susilowati', '3271160211737626', '082131436829', 'Jl. Raya Cibinong No. 67, Kel. Sukahati, Kec. Cibinong, Kab. Bogor'),
(117, 'Sigit Gunawan', '3271082105813619', '085727927298', 'Jl. Ciparigi Raya No. 176, Kel. Ciparigi, Kec. Bogor Utara, Kota Bogor'),
(118, 'Dedi Wibowo', '3271391207928999', '085382144402', 'Jl. Surya Kencana No. 40, Kel. Babakan, Kec. Bogor Tengah, Kota Bogor'),
(119, 'Wahyu Damayanti', '3201392802867320', '087858557943', 'Jl. Kebon Pedes No. 56, Kel. Kebon Pedes, Kec. Tanah Sareal, Kota Bogor'),
(120, 'Putri Anwar', '3201042709988282', '085786866717', 'Jl. Mayor Oking No. 145, Kel. Karadenan, Kec. Cibinong, Kab. Bogor'),
(121, 'Maya Santoso', '3201212809841905', '085788268756', 'Jl. Sempur No. 39, Kel. Sempur, Kec. Bogor Tengah, Kota Bogor'),
(122, 'Dimas Safitri', '3271041503866807', '085385686878', 'Jl. Surya Kencana No. 24, Kel. Babakan, Kec. Bogor Tengah, Kota Bogor'),
(123, 'Yusuf Setiawan', '3271202401824170', '081239246218', 'Jl. Raya Cibinong No. 144, Kel. Sukahati, Kec. Cibinong, Kab. Bogor'),
(124, 'Fajar Mulyani', '3201281212728867', '081219263592', 'Jl. Cimanggu No. 19, Kel. Kedungwaringin, Kec. Tanah Sareal, Kota Bogor'),
(125, 'Tuti Prasetyo', '3271270603946888', '082261335545', 'Jl. Surya Kencana No. 9, Kel. Babakan, Kec. Bogor Tengah, Kota Bogor'),
(126, 'Dewi Kusumawardani', '3271062211978836', '085697715861', 'Jl. Surya Kencana No. 97, Kel. Babakan, Kec. Bogor Tengah, Kota Bogor'),
(127, 'Neni Pratama', '3201351309743649', '081213051483', 'Jl. Bangbarung Raya No. 31, Kel. Tegalgundil, Kec. Bogor Utara, Kota Bogor'),
(128, 'Dedi Febriana', '3271351304777547', '082230820038', 'Jl. KH. Soleh Iskandar No. 119, Kel. Kedunghalang, Kec. Bogor Utara, Kota Bogor'),
(129, 'Wulan Kusumawardani', '3201032611830257', '085737659807', 'Jl. KH. Soleh Iskandar No. 49, Kel. Kedunghalang, Kec. Bogor Utara, Kota Bogor'),
(130, 'Wawan Ramadhan', '3201292011920798', '085715937353', 'Jl. Mayor Oking No. 26, Kel. Karadenan, Kec. Cibinong, Kab. Bogor'),
(131, 'Dedi Saputra', '3201350701748256', '082141428626', 'Jl. Ciparigi Raya No. 113, Kel. Ciparigi, Kec. Bogor Utara, Kota Bogor'),
(132, 'Sigit Damayanti', '3271161003918541', '085765507111', 'Jl. Cimanggu No. 82, Kel. Kedungwaringin, Kec. Tanah Sareal, Kota Bogor'),
(133, 'Joko Susilowati', '3201361912992870', '085284605013', 'Jl. KH. Soleh Iskandar No. 71, Kel. Kedunghalang, Kec. Bogor Utara, Kota Bogor'),
(134, 'Laras Handayani', '3271252609806822', '085230027648', 'Jl. Surya Kencana No. 13, Kel. Babakan, Kec. Bogor Tengah, Kota Bogor'),
(135, 'Kartini Mulyani', '3201351604973693', '082129374563', 'Jl. KH. Soleh Iskandar No. 97, Kel. Kedunghalang, Kec. Bogor Utara, Kota Bogor'),
(136, 'Teguh Wibowo', '3271271809746364', '085744224936', 'Jl. Surya Kencana No. 15, Kel. Babakan, Kec. Bogor Tengah, Kota Bogor'),
(137, 'Ningsih Wibowo', '3201292806728776', '085716917129', 'Jl. Tegar Beriman No. 85, Kel. Tengah, Kec. Cibinong, Kab. Bogor'),
(138, 'Hadi Gunawan', '3201050710939157', '085774343201', 'Jl. KH. Soleh Iskandar No. 97, Kel. Kedunghalang, Kec. Bogor Utara, Kota Bogor'),
(139, 'Rudi Febriana', '3271010704931923', '085342560305', 'Jl. Tegar Beriman No. 86, Kel. Tengah, Kec. Cibinong, Kab. Bogor'),
(140, 'Wahyu Pertiwi', '3201260809804638', '085272579077', 'Jl. Cimanggu No. 181, Kel. Kedungwaringin, Kec. Tanah Sareal, Kota Bogor'),
(141, 'Fajar Mulyono', '3271200906868148', '085323234972', 'Jl. Sempur No. 167, Kel. Sempur, Kec. Bogor Tengah, Kota Bogor'),
(142, 'Budi Santoso', '3271141206830750', '087739698906', 'Jl. Surya Kencana No. 195, Kel. Babakan, Kec. Bogor Tengah, Kota Bogor'),
(143, 'Nur Kurniawan', '3271361910936842', '082130456313', 'Jl. Pahlawan No. 5, Kel. Nanggewer, Kec. Cibinong, Kab. Bogor'),
(144, 'Wulan Novita', '3201251904859022', '082244537812', 'Jl. Tegar Beriman No. 85, Kel. Tengah, Kec. Cibinong, Kab. Bogor'),
(145, 'Surya Mulyani', '3271300612955771', '085628784915', 'Jl. Surya Kencana No. 186, Kel. Babakan, Kec. Bogor Tengah, Kota Bogor'),
(146, 'Rudi Mulyani', '3201352101860555', '081399686372', 'Jl. Raya Dramaga No. 126, Kel. Dramaga, Kec. Dramaga, Kab. Bogor'),
(147, 'Dedi Purnomo', '3201270511771114', '085611226946', 'Jl. Mayor Oking No. 196, Kel. Karadenan, Kec. Cibinong, Kab. Bogor'),
(148, 'Laras Pangestu', '3271240210907917', '085312111482', 'Jl. Ciparigi Raya No. 130, Kel. Ciparigi, Kec. Bogor Utara, Kota Bogor'),
(149, 'Laras Syahputra', '3271010109934502', '087848478684', 'Jl. Raya Cibinong No. 137, Kel. Sukahati, Kec. Cibinong, Kab. Bogor'),
(150, 'Sari Anggraini', '3271120402862440', '085735760684', 'Jl. Raya Cibinong No. 129, Kel. Sukahati, Kec. Cibinong, Kab. Bogor'),
(151, 'Nur Puspitasari', '3271230907726113', '085271605634', 'Jl. Kebon Pedes No. 135, Kel. Kebon Pedes, Kec. Tanah Sareal, Kota Bogor'),
(152, 'Surya Wijaya', '3201202202900520', '081364395532', 'Jl. Cimanggu No. 63, Kel. Kedungwaringin, Kec. Tanah Sareal, Kota Bogor'),
(153, 'Budi Kurniawan', '3271042101922808', '081377089857', 'Jl. Nusa Indah No. 97, Kel. Rawapanjang, Kec. Bojong Gede, Kab. Bogor'),
(154, 'Sri Yulianto', '3271372802988654', '081240838737', 'Jl. Raya Citeureup No. 166, Kel. Citeureup, Kec. Citeureup, Kab. Bogor'),
(155, 'Siti Ramadhan', '3271180202914594', '087885633013', 'Jl. Ciparigi Raya No. 178, Kel. Ciparigi, Kec. Bogor Utara, Kota Bogor'),
(156, 'Intan Anggraini', '3271020710746526', '081350168264', 'Jl. Mayor Oking No. 46, Kel. Karadenan, Kec. Cibinong, Kab. Bogor'),
(157, 'Joko Pertiwi', '3201372707918857', '082261518966', 'Jl. Bangbarung Raya No. 145, Kel. Tegalgundil, Kec. Bogor Utara, Kota Bogor'),
(158, 'Yusuf Hidayat', '3201332406711601', '085241157840', 'Jl. KH. Soleh Iskandar No. 177, Kel. Kedunghalang, Kec. Bogor Utara, Kota Bogor'),
(159, 'Tuti Novita', '3271210111787382', '085340620216', 'Jl. Pahlawan No. 88, Kel. Nanggewer, Kec. Cibinong, Kab. Bogor'),
(160, 'Rina Ramadhan', '3271280611886228', '081393029219', 'Jl. Raya Bojong Gede No. 142, Kel. Bojonggede, Kec. Bojong Gede, Kab. Bogor'),
(161, 'Sari Maheswari', '3201060903822528', '085252503832', 'Jl. Rancamaya No. 64, Kel. Kertamaya, Kec. Bogor Selatan, Kota Bogor'),
(162, 'Nana Firmansyah', '3201011008814420', '081327784789', 'Jl. Raya Bojong Gede No. 28, Kel. Bojonggede, Kec. Bojong Gede, Kab. Bogor'),
(163, 'Ratna Maheswari', '3271291809866686', '081313524813', 'Jl. Pahlawan No. 48, Kel. Nanggewer, Kec. Cibinong, Kab. Bogor'),
(164, 'Hendra Priyanti', '3201392006976312', '081249171088', 'Jl. Pahlawan No. 91, Kel. Nanggewer, Kec. Cibinong, Kab. Bogor'),
(165, 'Neni Oktavia', '3201360810862779', '085232750139', 'Jl. Raya Citeureup No. 100, Kel. Citeureup, Kec. Citeureup, Kab. Bogor'),
(166, 'Ahmad Irawan', '3271181603722740', '085247038975', 'Jl. KH. Soleh Iskandar No. 69, Kel. Kedunghalang, Kec. Bogor Utara, Kota Bogor'),
(167, 'Arif Priyanti', '3271051205778124', '087792767884', 'Jl. Raya Citeureup No. 77, Kel. Citeureup, Kec. Citeureup, Kab. Bogor'),
(168, 'Slamet Purnomo', '3201091001825444', '087760987966', 'Jl. Ciparigi Raya No. 118, Kel. Ciparigi, Kec. Bogor Utara, Kota Bogor'),
(169, 'Arif Lestari', '3271282711892231', '082153038948', 'Jl. Cikaret No. 113, Kel. Cikaret, Kec. Bogor Selatan, Kota Bogor'),
(170, 'Putri Mulyani', '3201311103825229', '082194946730', 'Jl. Kebon Pedes No. 178, Kel. Kebon Pedes, Kec. Tanah Sareal, Kota Bogor'),
(171, 'Fitri Prasetyo', '3201211305966438', '082225285764', 'Jl. Mercedes Benz No. 148, Kel. Cicadas, Kec. Gunung Putri, Kab. Bogor'),
(172, 'Hendra Wibowo', '3201360112843435', '085349101812', 'Jl. Cimanggu No. 52, Kel. Kedungwaringin, Kec. Tanah Sareal, Kota Bogor'),
(173, 'Eko Oktavia', '3271092105774140', '085666791272', 'Jl. Pahlawan No. 105, Kel. Nanggewer, Kec. Cibinong, Kab. Bogor'),
(174, 'Hadi Maharani', '3271391610828756', '087866143368', 'Jl. Nusa Indah No. 19, Kel. Rawapanjang, Kec. Bojong Gede, Kab. Bogor'),
(175, 'Rudi Priyanti', '3271352011991393', '081343316996', 'Jl. Raya Dramaga No. 10, Kel. Dramaga, Kec. Dramaga, Kab. Bogor'),
(176, 'Slamet Febriana', '3201372111906548', '082267774765', 'Jl. Raya Bojong Gede No. 43, Kel. Bojonggede, Kec. Bojong Gede, Kab. Bogor'),
(177, 'Fajar Puspitasari', '3201170809938500', '087887915846', 'Jl. Tegar Beriman No. 3, Kel. Tengah, Kec. Cibinong, Kab. Bogor'),
(178, 'Eko Suryadi', '3271241308949644', '087830232642', 'Jl. Cimanggu No. 57, Kel. Kedungwaringin, Kec. Tanah Sareal, Kota Bogor'),
(179, 'Sari Purnomo', '3271071007991407', '081329015320', 'Jl. Raya Bojong Gede No. 7, Kel. Bojonggede, Kec. Bojong Gede, Kab. Bogor'),
(180, 'Agus Maheswari', '3271302604867913', '082273909453', 'Jl. Raya Bojong Gede No. 80, Kel. Bojonggede, Kec. Bojong Gede, Kab. Bogor'),
(181, 'Bambang Setiawan', '3271210305711886', '081256047142', 'Jl. Tegar Beriman No. 113, Kel. Tengah, Kec. Cibinong, Kab. Bogor'),
(182, 'Lestari Ramadhan', '3201161703872624', '082285141654', 'Jl. Tegar Beriman No. 174, Kel. Tengah, Kec. Cibinong, Kab. Bogor'),
(183, 'Sri Ramadhan', '3201262103757081', '085213918120', 'Jl. Raya Citeureup No. 119, Kel. Citeureup, Kec. Citeureup, Kab. Bogor'),
(184, 'Yusuf Nugroho', '3271381407703520', '085747358810', 'Jl. Kebon Pedes No. 51, Kel. Kebon Pedes, Kec. Tanah Sareal, Kota Bogor'),
(185, 'Arif Wardani', '3201350606803229', '085325294777', 'Jl. Pahlawan No. 148, Kel. Nanggewer, Kec. Cibinong, Kab. Bogor'),
(186, 'Laras Wibowo', '3271342106896368', '087762686364', 'Jl. Sempur No. 172, Kel. Sempur, Kec. Bogor Tengah, Kota Bogor'),
(187, 'Agus Purnomo', '3271232808892827', '082192474715', 'Jl. Cimanggu No. 30, Kel. Kedungwaringin, Kec. Tanah Sareal, Kota Bogor'),
(188, 'Sri Kurniawan', '3201210404791917', '085660104292', 'Jl. Cimanggu No. 22, Kel. Kedungwaringin, Kec. Tanah Sareal, Kota Bogor'),
(189, 'Bambang Wulandari', '3271272003886287', '085234931439', 'Jl. KH. Soleh Iskandar No. 131, Kel. Kedunghalang, Kec. Bogor Utara, Kota Bogor'),
(190, 'Siti Pertiwi', '3201360608792299', '085652222214', 'Jl. Mercedes Benz No. 163, Kel. Cicadas, Kec. Gunung Putri, Kab. Bogor'),
(191, 'Dewi Prasetyo', '3201230108743197', '085285374270', 'Jl. Tajur No. 159, Kel. Tajur, Kec. Citeureup, Kab. Bogor'),
(192, 'Yanti Suryadi', '3271272208837273', '085332448383', 'Jl. Raya Gunung Putri No. 168, Kel. Gunung Putri, Kec. Gunung Putri, Kab. Bogor'),
(193, 'Intan Syahputra', '3201151001783684', '087848744673', 'Jl. Pahlawan No. 145, Kel. Nanggewer, Kec. Cibinong, Kab. Bogor'),
(194, 'Joko Febriana', '3271372408878370', '081386868379', 'Jl. Bangbarung Raya No. 200, Kel. Tegalgundil, Kec. Bogor Utara, Kota Bogor'),
(195, 'Fajar Wulandari', '3271352701947232', '087839332201', 'Jl. Tegar Beriman No. 69, Kel. Tengah, Kec. Cibinong, Kab. Bogor'),
(196, 'Fajar Pratama', '3201202801844306', '082221674661', 'Jl. Raya Citeureup No. 27, Kel. Citeureup, Kec. Citeureup, Kab. Bogor'),
(197, 'Ani Wardani', '3201142612885745', '087794929036', 'Jl. Tajur No. 31, Kel. Tajur, Kec. Citeureup, Kab. Bogor'),
(198, 'Indah Lestari', '3201142704950973', '087757085656', 'Jl. Raya Citeureup No. 43, Kel. Citeureup, Kec. Citeureup, Kab. Bogor'),
(199, 'Dewi Firmansyah', '3201212305799384', '082179043610', 'Jl. Raya Dramaga No. 72, Kel. Dramaga, Kec. Dramaga, Kab. Bogor'),
(200, 'Nur Syahputra', '3271040911742175', '085729628462', 'Jl. Tegar Beriman No. 35, Kel. Tengah, Kec. Cibinong, Kab. Bogor'),
(201, 'Dewi Wardani', '3271320510904403', '085260354777', 'Jl. Cikaret No. 64, Kel. Cikaret, Kec. Bogor Selatan, Kota Bogor'),
(202, 'Yusuf Oktavia', '3201261712786047', '085375504221', 'Jl. Tajur No. 20, Kel. Tajur, Kec. Citeureup, Kab. Bogor'),
(203, 'Rina Syahputra', '3201062408905870', '081381729237', 'Jl. Cikaret No. 149, Kel. Cikaret, Kec. Bogor Selatan, Kota Bogor'),
(204, 'Wulan Suryadi', '3271141605804647', '082283458776', 'Jl. Nusa Indah No. 56, Kel. Rawapanjang, Kec. Bojong Gede, Kab. Bogor'),
(205, 'Sri Firmansyah', '3271222201711632', '085312185246', 'Jl. Cimanggu No. 34, Kel. Kedungwaringin, Kec. Tanah Sareal, Kota Bogor'),
(206, 'Nur Mulyono', '3271300107762162', '082131337593', 'Jl. Tegar Beriman No. 41, Kel. Tengah, Kec. Cibinong, Kab. Bogor'),
(207, 'Surya Pertiwi', '3271170306912712', '081263196064', 'Jl. Sempur No. 24, Kel. Sempur, Kec. Bogor Tengah, Kota Bogor'),
(208, 'Surya Pratama', '3201282102921560', '081238644905', 'Jl. Rancamaya No. 186, Kel. Kertamaya, Kec. Bogor Selatan, Kota Bogor'),
(209, 'Ani Prasetyo', '3201380809917292', '081211082139', 'Jl. Mercedes Benz No. 20, Kel. Cicadas, Kec. Gunung Putri, Kab. Bogor'),
(210, 'Dian Susilowati', '3271091602776277', '081323747542', 'Jl. Cikaret No. 31, Kel. Cikaret, Kec. Bogor Selatan, Kota Bogor'),
(211, 'jokowi', NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Struktur dari tabel `region_clustering_log`
--

CREATE TABLE `region_clustering_log` (
  `id` int NOT NULL,
  `k_used` int NOT NULL,
  `total_kecamatan` int NOT NULL,
  `total_pengguna_terparsing` int NOT NULL,
  `total_pengguna_gagal_parsing` int NOT NULL,
  `execution_time` float DEFAULT NULL,
  `status` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `error_message` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime DEFAULT (now())
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `region_cluster_result`
--

CREATE TABLE `region_cluster_result` (
  `id` int NOT NULL,
  `kecamatan` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `kota` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `jumlah_pengguna` int NOT NULL,
  `jumlah_kelurahan_unik` int NOT NULL,
  `cluster_label` int NOT NULL,
  `cluster_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `deskripsi` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `rekomendasi` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime DEFAULT (now()),
  `updated_at` datetime DEFAULT (now())
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `simpanana_minyak_pelanggan`
--

CREATE TABLE `simpanana_minyak_pelanggan` (
  `id_simpanan_minyak_pelanggan` bigint NOT NULL,
  `id_pelanggan` bigint NOT NULL,
  `nominal_uang_dimiliki` float DEFAULT NULL COMMENT 'Saldo uang yang dimiliki pelanggan',
  `total_stor_minyak` float DEFAULT NULL COMMENT 'Total akumulasi setoran minyak',
  `total_tarik_uang_dimiki` float DEFAULT NULL COMMENT 'Total akumulasi uang yang sudah ditarik'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `simpanana_minyak_pelanggan`
--

INSERT INTO `simpanana_minyak_pelanggan` (`id_simpanan_minyak_pelanggan`, `id_pelanggan`, `nominal_uang_dimiliki`, `total_stor_minyak`, `total_tarik_uang_dimiki`) VALUES
(104, 111, 371843, 61973.8, 0),
(105, 112, 608504, 101417, 0),
(106, 113, 775394, 129232, 0),
(107, 114, 560410, 93401.7, 0),
(108, 115, 508370, 84728.3, 0),
(109, 116, 498973, 83162.2, 0),
(110, 117, 510450, 85075, 0),
(111, 118, 412459, 68743.1, 0),
(112, 119, 436352, 72725.4, 0),
(113, 120, 486079, 81013.1, 0),
(114, 121, 556961, 92826.8, 0),
(115, 122, 410833, 68472.2, 0),
(116, 123, 649798, 108300, 0),
(117, 124, 618065, 103011, 0),
(118, 125, 763171, 127195, 0),
(119, 126, 140806, 23467.6, 0),
(120, 127, 93195, 15532.5, 0),
(121, 128, 165155, 27525.8, 0),
(122, 129, 215230, 35871.7, 0),
(123, 130, 128575, 21429.1, 0),
(124, 131, 187708, 31284.7, 0),
(125, 132, 187865, 31310.8, 0),
(126, 133, 95284.8, 15880.8, 0),
(127, 134, 197116, 32852.7, 0),
(128, 135, 115387, 19231.2, 0),
(129, 136, 110687, 18447.9, 0),
(130, 137, 101186, 16864.4, 0),
(131, 138, 129022, 21503.6, 0),
(132, 139, 109540, 18256.7, 0),
(133, 140, 163192, 27198.6, 0),
(134, 141, 96460.8, 16076.8, 0),
(135, 142, 118528, 19754.7, 0),
(136, 143, 129983, 21663.9, 0),
(137, 144, 193772, 32295.4, 0),
(138, 145, 78063.6, 13010.6, 0),
(139, 146, 29879.4, 4979.9, 0),
(140, 147, 35440.2, 5906.7, 0),
(141, 148, 22626, 3771, 0),
(142, 149, 30877.2, 5146.2, 0),
(143, 150, 31519.8, 5253.3, 0),
(144, 151, 29365.8, 4894.3, 0),
(145, 152, 34447.8, 5741.3, 0),
(146, 153, 32289.6, 5381.6, 0),
(147, 154, 36173.4, 6028.9, 0),
(148, 155, 31323.6, 5220.6, 0),
(149, 156, 43794.6, 7299.1, 0),
(150, 157, 46359, 7726.5, 0),
(151, 158, 21052.2, 3508.7, 0),
(152, 159, 26944.2, 4490.7, 0),
(153, 160, 22170.6, 3695.1, 0),
(154, 161, 19124.4, 3187.4, 0),
(155, 162, 43132.8, 7188.8, 0),
(156, 163, 35934, 5989, 0),
(157, 164, 34295.4, 5715.9, 0),
(158, 165, 39502.2, 6583.7, 0),
(159, 166, 34906.8, 5817.8, 0),
(160, 167, 27667.2, 4611.2, 0),
(161, 168, 21697.8, 3616.3, 0),
(162, 169, 38577, 6429.5, 0),
(163, 170, 38068.2, 6344.7, 0),
(164, 171, 8264.4, 1377.4, 0),
(165, 172, 6679.2, 1113.2, 0),
(166, 173, 10577.4, 1762.9, 0),
(167, 174, 6746.4, 1124.4, 0),
(168, 175, 3577.8, 596.3, 0),
(169, 176, 9673.2, 1612.2, 0),
(170, 177, 9036, 1506, 0),
(171, 178, 4444.2, 740.7, 0),
(172, 179, 6404.4, 1067.4, 0),
(173, 180, 5890.2, 981.7, 0),
(174, 181, 7770.6, 1295.1, 0),
(175, 182, 3891.6, 648.6, 0),
(176, 183, 9429, 1571.5, 0),
(177, 184, 9499.8, 1583.3, 0),
(178, 185, 8451.6, 1408.6, 0),
(179, 186, 2874, 479, 0),
(180, 187, 7776, 1296, 0),
(181, 188, 6877.8, 1146.3, 0),
(182, 189, 6850.2, 1141.7, 0),
(183, 190, 3936.6, 656.1, 0),
(184, 191, 7576.8, 1262.8, 0),
(185, 192, 7111.2, 1185.2, 0),
(186, 193, 3448.8, 574.8, 0),
(187, 194, 5574, 929, 0),
(188, 195, 5798.4, 966.4, 0),
(189, 196, 477, 79.5, 0),
(190, 197, 2260.8, 376.8, 0),
(191, 198, 1281, 213.5, 0),
(192, 199, 1351.8, 225.3, 0),
(193, 200, 760.8, 126.8, 0),
(194, 201, 1186.8, 197.8, 0),
(195, 202, 1192.2, 198.7, 0),
(196, 203, 805.8, 134.3, 0),
(197, 204, 2546.4, 424.4, 0),
(198, 205, 560.4, 93.4, 0),
(199, 206, 922.8, 153.8, 0),
(200, 207, 665.4, 110.9, 0),
(201, 208, 1570.8, 261.8, 0),
(202, 209, 1619.4, 269.9, 0),
(203, 210, 433.8, 72.3, 0),
(204, 211, 0, 0, 0);

-- --------------------------------------------------------

--
-- Struktur dari tabel `sotran_minyak`
--

CREATE TABLE `sotran_minyak` (
  `id_storan_minyak` bigint NOT NULL,
  `id_pelanggan` bigint NOT NULL,
  `tgl_setoran_minyak` date NOT NULL,
  `jam_storan_minyak` time NOT NULL,
  `qty_stor` float NOT NULL COMMENT 'Jumlah/berat minyak yang disetor',
  `harga_storan_minyak` float NOT NULL COMMENT 'Nilai harga dari setoran minyak'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `sotran_minyak`
--

INSERT INTO `sotran_minyak` (`id_storan_minyak`, `id_pelanggan`, `tgl_setoran_minyak`, `jam_storan_minyak`, `qty_stor`, `harga_storan_minyak`) VALUES
(835, 111, '2026-06-01', '06:58:26', 4889.7, 29338.2),
(836, 111, '2026-06-03', '08:55:13', 4464.3, 26785.8),
(837, 111, '2026-06-05', '05:37:46', 2886.8, 17320.8),
(838, 111, '2026-06-06', '07:50:08', 5265.2, 31591.2),
(839, 111, '2026-06-10', '05:15:35', 2991.1, 17946.6),
(840, 111, '2026-06-11', '09:18:49', 4404, 26424),
(841, 111, '2026-06-12', '07:13:33', 6964.5, 41787),
(842, 111, '2026-06-13', '08:18:41', 5563.8, 33382.8),
(843, 111, '2026-06-15', '06:31:24', 2218.3, 13309.8),
(844, 111, '2026-06-17', '08:40:38', 2451, 14706),
(845, 111, '2026-06-19', '05:23:59', 3349.8, 20098.8),
(846, 111, '2026-06-21', '08:55:53', 3265.9, 19595.4),
(847, 111, '2026-06-22', '07:34:43', 4273.5, 25641),
(848, 111, '2026-06-24', '08:49:04', 2691.1, 16146.6),
(849, 111, '2026-06-25', '05:00:16', 2066.8, 12400.8),
(850, 111, '2026-06-27', '08:32:18', 4228, 25368),
(851, 112, '2026-06-02', '06:03:15', 3749.9, 22499.4),
(852, 112, '2026-06-03', '08:07:29', 2344.9, 14069.4),
(853, 112, '2026-06-04', '05:19:42', 4449.2, 26695.2),
(854, 112, '2026-06-05', '05:00:45', 7063.7, 42382.2),
(855, 112, '2026-06-06', '08:22:33', 3067.3, 18403.8),
(856, 112, '2026-06-07', '07:10:23', 4068.9, 24413.4),
(857, 112, '2026-06-09', '07:46:56', 2507.7, 15046.2),
(858, 112, '2026-06-10', '05:21:51', 2472.2, 14833.2),
(859, 112, '2026-06-12', '07:45:36', 5045, 30270),
(860, 112, '2026-06-13', '09:23:03', 6083.5, 36501),
(861, 112, '2026-06-14', '09:10:23', 3998.4, 23990.4),
(862, 112, '2026-06-15', '05:57:36', 2629.2, 15775.2),
(863, 112, '2026-06-16', '05:14:47', 4696.5, 28179),
(864, 112, '2026-06-17', '05:54:55', 4035.3, 24211.8),
(865, 112, '2026-06-18', '05:30:23', 2049.2, 12295.2),
(866, 112, '2026-06-20', '05:35:51', 4397.3, 26383.8),
(867, 112, '2026-06-21', '08:14:20', 5655.8, 33934.8),
(868, 112, '2026-06-22', '07:17:52', 2993.1, 17958.6),
(869, 112, '2026-06-23', '07:07:32', 2311.5, 13869),
(870, 112, '2026-06-25', '05:11:14', 4693.3, 28159.8),
(871, 112, '2026-06-26', '08:04:56', 7796.9, 46781.4),
(872, 112, '2026-06-27', '07:20:05', 4959.4, 29756.4),
(873, 112, '2026-06-28', '05:23:12', 4212.4, 25274.4),
(874, 112, '2026-06-29', '07:47:39', 3166.4, 18998.4),
(875, 112, '2026-06-30', '07:37:31', 2970.3, 17821.8),
(876, 113, '2026-06-01', '05:02:58', 4846.6, 29079.6),
(877, 113, '2026-06-02', '09:26:44', 2925.9, 17555.4),
(878, 113, '2026-06-04', '08:47:05', 5582.3, 33493.8),
(879, 113, '2026-06-05', '08:04:37', 5843.2, 35059.2),
(880, 113, '2026-06-07', '08:42:08', 4271.3, 25627.8),
(881, 113, '2026-06-08', '07:54:20', 2947.1, 17682.6),
(882, 113, '2026-06-09', '08:44:53', 5704.2, 34225.2),
(883, 113, '2026-06-10', '07:28:17', 4941.4, 29648.4),
(884, 113, '2026-06-11', '06:08:49', 2934.4, 17606.4),
(885, 113, '2026-06-12', '05:10:28', 6262.8, 37576.8),
(886, 113, '2026-06-13', '09:22:49', 5108.3, 30649.8),
(887, 113, '2026-06-14', '07:29:16', 2830.5, 16983),
(888, 113, '2026-06-15', '05:10:51', 5409.9, 32459.4),
(889, 113, '2026-06-16', '09:02:13', 4744.2, 28465.2),
(890, 113, '2026-06-17', '07:09:05', 5343.7, 32062.2),
(891, 113, '2026-06-18', '07:25:32', 4844.6, 29067.6),
(892, 113, '2026-06-19', '06:01:25', 2831.8, 16990.8),
(893, 113, '2026-06-20', '09:15:06', 7405.8, 44434.8),
(894, 113, '2026-06-21', '06:07:00', 3848.2, 23089.2),
(895, 113, '2026-06-23', '06:08:12', 2246.7, 13480.2),
(896, 113, '2026-06-24', '07:43:40', 5294.7, 31768.2),
(897, 113, '2026-06-25', '05:37:37', 5750.3, 34501.8),
(898, 113, '2026-06-26', '05:04:12', 4382.4, 26294.4),
(899, 113, '2026-06-27', '06:05:57', 7478.3, 44869.8),
(900, 113, '2026-06-28', '07:07:02', 5389.1, 32334.6),
(901, 113, '2026-06-29', '05:10:59', 5769.1, 34614.6),
(902, 113, '2026-06-30', '08:31:01', 4295.5, 25773),
(903, 114, '2026-06-01', '08:12:41', 3532.1, 21192.6),
(904, 114, '2026-06-02', '09:15:40', 5538.6, 33231.6),
(905, 114, '2026-06-05', '05:24:50', 8146.3, 48877.8),
(906, 114, '2026-06-06', '08:22:58', 6522.6, 39135.6),
(907, 114, '2026-06-07', '07:24:17', 4262.6, 25575.6),
(908, 114, '2026-06-08', '07:38:14', 2719.3, 16315.8),
(909, 114, '2026-06-09', '07:03:51', 2117.2, 12703.2),
(910, 114, '2026-06-10', '09:22:49', 5966.1, 35796.6),
(911, 114, '2026-06-12', '06:06:15', 5505.9, 33035.4),
(912, 114, '2026-06-14', '07:34:52', 4627.5, 27765),
(913, 114, '2026-06-15', '05:48:14', 5164.9, 30989.4),
(914, 114, '2026-06-16', '08:22:59', 4302.8, 25816.8),
(915, 114, '2026-06-19', '06:15:37', 7786.6, 46719.6),
(916, 114, '2026-06-20', '07:58:37', 4650.9, 27905.4),
(917, 114, '2026-06-21', '07:36:36', 2112.8, 12676.8),
(918, 114, '2026-06-22', '06:53:51', 2568.4, 15410.4),
(919, 114, '2026-06-23', '08:34:19', 5526.5, 33159),
(920, 114, '2026-06-24', '05:05:03', 2702.2, 16213.2),
(921, 114, '2026-06-28', '06:01:33', 2930.5, 17583),
(922, 114, '2026-06-29', '07:58:39', 3912, 23472),
(923, 114, '2026-06-30', '06:21:45', 2805.9, 16835.4),
(924, 115, '2026-06-01', '07:08:10', 3346.2, 20077.2),
(925, 115, '2026-06-02', '08:50:40', 4929.4, 29576.4),
(926, 115, '2026-06-03', '07:11:45', 5842.6, 35055.6),
(927, 115, '2026-06-04', '09:50:22', 5875, 35250),
(928, 115, '2026-06-05', '06:24:19', 3982.7, 23896.2),
(929, 115, '2026-06-10', '07:08:11', 4936, 29616),
(930, 115, '2026-06-11', '09:25:54', 4915.3, 29491.8),
(931, 115, '2026-06-12', '05:11:38', 8903.3, 53419.8),
(932, 115, '2026-06-13', '09:14:40', 4721.6, 28329.6),
(933, 115, '2026-06-17', '08:09:21', 4262.2, 25573.2),
(934, 115, '2026-06-19', '07:10:40', 6333.3, 37999.8),
(935, 115, '2026-06-23', '05:52:45', 5541.3, 33247.8),
(936, 115, '2026-06-24', '07:28:00', 4680.1, 28080.6),
(937, 115, '2026-06-26', '05:22:16', 3902.2, 23413.2),
(938, 115, '2026-06-28', '05:03:24', 5148.1, 30888.6),
(939, 115, '2026-06-29', '08:10:56', 3752.9, 22517.4),
(940, 115, '2026-06-30', '08:22:34', 3656.1, 21936.6),
(941, 116, '2026-06-01', '05:35:57', 2643.6, 15861.6),
(942, 116, '2026-06-02', '07:38:39', 5912.2, 35473.2),
(943, 116, '2026-06-03', '05:27:41', 5572.9, 33437.4),
(944, 116, '2026-06-04', '08:10:03', 2660, 15960),
(945, 116, '2026-06-05', '06:26:44', 3034.3, 18205.8),
(946, 116, '2026-06-06', '09:16:42', 6230.5, 37383),
(947, 116, '2026-06-07', '06:06:03', 3126.1, 18756.6),
(948, 116, '2026-06-08', '09:53:31', 3571.6, 21429.6),
(949, 116, '2026-06-10', '07:00:27', 2614.4, 15686.4),
(950, 116, '2026-06-11', '09:30:12', 2350.5, 14103),
(951, 116, '2026-06-14', '06:10:40', 2387.9, 14327.4),
(952, 116, '2026-06-15', '05:30:54', 3167.2, 19003.2),
(953, 116, '2026-06-16', '08:30:31', 2462, 14772),
(954, 116, '2026-06-19', '09:24:11', 7139, 42834),
(955, 116, '2026-06-20', '06:28:02', 4579.6, 27477.6),
(956, 116, '2026-06-21', '08:16:14', 3053.2, 18319.2),
(957, 116, '2026-06-22', '09:03:09', 5348.3, 32089.8),
(958, 116, '2026-06-24', '05:05:42', 5008.9, 30053.4),
(959, 116, '2026-06-26', '09:14:35', 4598.4, 27590.4),
(960, 116, '2026-06-27', '09:26:34', 2953.3, 17719.8),
(961, 116, '2026-06-29', '08:36:56', 4748.3, 28489.8),
(962, 117, '2026-06-02', '05:27:05', 2770.9, 16625.4),
(963, 117, '2026-06-03', '08:12:52', 5953.1, 35718.6),
(964, 117, '2026-06-04', '09:16:20', 4508.9, 27053.4),
(965, 117, '2026-06-05', '05:05:24', 8319.5, 49917),
(966, 117, '2026-06-06', '07:33:29', 5770.4, 34622.4),
(967, 117, '2026-06-10', '05:50:44', 5668.6, 34011.6),
(968, 117, '2026-06-13', '08:07:26', 6094.9, 36569.4),
(969, 117, '2026-06-15', '09:37:37', 2598.6, 15591.6),
(970, 117, '2026-06-16', '05:59:06', 5033.5, 30201),
(971, 117, '2026-06-17', '05:50:18', 4250.7, 25504.2),
(972, 117, '2026-06-18', '07:56:26', 5469.9, 32819.4),
(973, 117, '2026-06-19', '09:38:30', 4268.3, 25609.8),
(974, 117, '2026-06-20', '06:39:38', 2757.5, 16545),
(975, 117, '2026-06-23', '08:02:25', 4723.3, 28339.8),
(976, 117, '2026-06-24', '07:44:15', 5558.3, 33349.8),
(977, 117, '2026-06-26', '07:57:23', 2949.8, 17698.8),
(978, 117, '2026-06-27', '07:19:17', 3007.4, 18044.4),
(979, 117, '2026-06-28', '05:55:14', 5371.4, 32228.4),
(980, 118, '2026-06-03', '07:52:03', 5038, 30228),
(981, 118, '2026-06-07', '06:04:19', 4061.1, 24366.6),
(982, 118, '2026-06-08', '08:08:49', 4838.3, 29029.8),
(983, 118, '2026-06-09', '09:01:11', 5405.2, 32431.2),
(984, 118, '2026-06-10', '06:53:03', 2771.1, 16626.6),
(985, 118, '2026-06-11', '08:03:58', 2998, 17988),
(986, 118, '2026-06-12', '07:52:29', 4335.4, 26012.4),
(987, 118, '2026-06-14', '05:43:01', 4020.5, 24123),
(988, 118, '2026-06-15', '08:38:28', 2967.8, 17806.8),
(989, 118, '2026-06-19', '09:35:22', 3960.2, 23761.2),
(990, 118, '2026-06-20', '07:47:53', 4901, 29406),
(991, 118, '2026-06-21', '07:01:24', 4755.4, 28532.4),
(992, 118, '2026-06-23', '09:49:13', 2198.6, 13191.6),
(993, 118, '2026-06-24', '06:43:13', 5428.4, 32570.4),
(994, 118, '2026-06-25', '08:32:01', 3076.3, 18457.8),
(995, 118, '2026-06-28', '05:30:58', 5458.5, 32751),
(996, 118, '2026-06-29', '06:38:51', 2529.3, 15175.8),
(997, 119, '2026-06-07', '09:52:39', 3866.8, 23200.8),
(998, 119, '2026-06-08', '05:00:32', 3588.6, 21531.6),
(999, 119, '2026-06-09', '07:35:41', 5997.7, 35986.2),
(1000, 119, '2026-06-10', '07:19:43', 4375.1, 26250.6),
(1001, 119, '2026-06-12', '07:40:20', 2965.5, 17793),
(1002, 119, '2026-06-13', '07:12:09', 6961.8, 41770.8),
(1003, 119, '2026-06-14', '06:57:03', 4069.2, 24415.2),
(1004, 119, '2026-06-15', '09:25:42', 5221.7, 31330.2),
(1005, 119, '2026-06-20', '05:41:31', 4071.6, 24429.6),
(1006, 119, '2026-06-21', '07:58:26', 5989.9, 35939.4),
(1007, 119, '2026-06-22', '05:37:45', 3618.4, 21710.4),
(1008, 119, '2026-06-23', '06:21:46', 5979, 35874),
(1009, 119, '2026-06-25', '09:40:50', 4853.5, 29121),
(1010, 119, '2026-06-26', '07:32:19', 5784.9, 34709.4),
(1011, 119, '2026-06-29', '09:11:18', 5381.7, 32290.2),
(1012, 120, '2026-06-03', '07:23:16', 5152.4, 30914.4),
(1013, 120, '2026-06-05', '05:30:03', 5814.9, 34889.4),
(1014, 120, '2026-06-06', '09:04:30', 7515.6, 45093.6),
(1015, 120, '2026-06-07', '09:07:55', 5557.7, 33346.2),
(1016, 120, '2026-06-08', '09:19:26', 4722.8, 28336.8),
(1017, 120, '2026-06-09', '06:08:12', 2216.2, 13297.2),
(1018, 120, '2026-06-10', '09:57:58', 3370.7, 20224.2),
(1019, 120, '2026-06-11', '06:20:55', 5946.6, 35679.6),
(1020, 120, '2026-06-12', '08:21:40', 6971.5, 41829),
(1021, 120, '2026-06-16', '07:40:03', 5946.6, 35679.6),
(1022, 120, '2026-06-18', '07:13:48', 2018.9, 12113.4),
(1023, 120, '2026-06-19', '06:31:50', 6993.7, 41962.2),
(1024, 120, '2026-06-21', '05:08:39', 5054.3, 30325.8),
(1025, 120, '2026-06-22', '08:25:27', 3734.8, 22408.8),
(1026, 120, '2026-06-24', '08:00:02', 5861.3, 35167.8),
(1027, 120, '2026-06-28', '07:00:57', 4135.1, 24810.6),
(1028, 121, '2026-06-01', '07:18:29', 5295.4, 31772.4),
(1029, 121, '2026-06-02', '09:33:21', 4911.3, 29467.8),
(1030, 121, '2026-06-03', '06:21:57', 3734.7, 22408.2),
(1031, 121, '2026-06-04', '06:10:58', 3960.7, 23764.2),
(1032, 121, '2026-06-05', '06:14:46', 7493.9, 44963.4),
(1033, 121, '2026-06-07', '06:46:01', 5939.5, 35637),
(1034, 121, '2026-06-08', '06:07:23', 4358.8, 26152.8),
(1035, 121, '2026-06-09', '05:24:56', 4844.4, 29066.4),
(1036, 121, '2026-06-10', '09:39:03', 4561.3, 27367.8),
(1037, 121, '2026-06-12', '05:41:53', 5313.8, 31882.8),
(1038, 121, '2026-06-13', '08:28:24', 2925, 17550),
(1039, 121, '2026-06-17', '07:30:44', 2494.4, 14966.4),
(1040, 121, '2026-06-18', '05:19:26', 2612.5, 15675),
(1041, 121, '2026-06-19', '07:39:38', 6499.5, 38997),
(1042, 121, '2026-06-21', '08:53:57', 4802.9, 28817.4),
(1043, 121, '2026-06-22', '09:07:18', 2419.7, 14518.2),
(1044, 121, '2026-06-25', '05:31:12', 2456.1, 14736.6),
(1045, 121, '2026-06-26', '09:12:22', 6358.5, 38151),
(1046, 121, '2026-06-27', '05:35:31', 6203, 37218),
(1047, 121, '2026-06-30', '08:21:15', 5641.4, 33848.4),
(1048, 122, '2026-06-01', '07:16:29', 5954.7, 35728.2),
(1049, 122, '2026-06-03', '06:55:02', 2200.3, 13201.8),
(1050, 122, '2026-06-04', '07:51:43', 5409, 32454),
(1051, 122, '2026-06-05', '05:54:48', 4621.3, 27727.8),
(1052, 122, '2026-06-08', '05:54:08', 5561.2, 33367.2),
(1053, 122, '2026-06-09', '06:21:22', 4653.4, 27920.4),
(1054, 122, '2026-06-15', '09:17:56', 5578.1, 33468.6),
(1055, 122, '2026-06-16', '07:52:21', 4932.3, 29593.8),
(1056, 122, '2026-06-17', '08:25:29', 2731.5, 16389),
(1057, 122, '2026-06-19', '08:51:26', 4062, 24372),
(1058, 122, '2026-06-22', '06:07:08', 4595.4, 27572.4),
(1059, 122, '2026-06-25', '05:54:10', 4784.7, 28708.2),
(1060, 122, '2026-06-27', '08:51:36', 3558, 21348),
(1061, 122, '2026-06-28', '06:39:24', 4713.6, 28281.6),
(1062, 122, '2026-06-29', '09:01:55', 5116.7, 30700.2),
(1063, 123, '2026-06-01', '07:42:43', 2994.3, 17965.8),
(1064, 123, '2026-06-02', '06:53:52', 4565.6, 27393.6),
(1065, 123, '2026-06-03', '09:03:00', 4233.4, 25400.4),
(1066, 123, '2026-06-04', '06:32:54', 4573.6, 27441.6),
(1067, 123, '2026-06-05', '06:04:48', 5229.3, 31375.8),
(1068, 123, '2026-06-06', '07:03:32', 5046.6, 30279.6),
(1069, 123, '2026-06-07', '08:25:52', 2890.8, 17344.8),
(1070, 123, '2026-06-08', '08:28:51', 2940, 17640),
(1071, 123, '2026-06-09', '05:54:31', 4292.1, 25752.6),
(1072, 123, '2026-06-10', '05:31:47', 3788.3, 22729.8),
(1073, 123, '2026-06-11', '05:25:26', 4613.5, 27681),
(1074, 123, '2026-06-12', '05:50:38', 2925.1, 17550.6),
(1075, 123, '2026-06-13', '09:35:13', 8142.6, 48855.6),
(1076, 123, '2026-06-14', '08:21:23', 4618.4, 27710.4),
(1077, 123, '2026-06-15', '06:54:29', 5301.2, 31807.2),
(1078, 123, '2026-06-16', '09:38:30', 3327.9, 19967.4),
(1079, 123, '2026-06-18', '07:45:28', 4866.6, 29199.6),
(1080, 123, '2026-06-19', '06:00:21', 3506.8, 21040.8),
(1081, 123, '2026-06-21', '07:35:33', 3420.6, 20523.6),
(1082, 123, '2026-06-23', '05:02:57', 3495.6, 20973.6),
(1083, 123, '2026-06-24', '06:52:45', 2656.6, 15939.6),
(1084, 123, '2026-06-25', '08:06:16', 4970, 29820),
(1085, 123, '2026-06-26', '08:13:29', 5582.1, 33492.6),
(1086, 123, '2026-06-27', '07:06:48', 6660.8, 39964.8),
(1087, 123, '2026-06-29', '09:07:49', 3657.9, 21947.4),
(1088, 124, '2026-06-01', '09:56:20', 4630.1, 27780.6),
(1089, 124, '2026-06-02', '08:26:38', 4016.4, 24098.4),
(1090, 124, '2026-06-03', '06:17:25', 5663.6, 33981.6),
(1091, 124, '2026-06-05', '08:51:08', 8729.7, 52378.2),
(1092, 124, '2026-06-06', '09:19:53', 3524.7, 21148.2),
(1093, 124, '2026-06-07', '07:45:47', 4806, 28836),
(1094, 124, '2026-06-10', '06:12:13', 5742, 34452),
(1095, 124, '2026-06-12', '07:58:43', 5788, 34728),
(1096, 124, '2026-06-13', '06:32:34', 3576.2, 21457.2),
(1097, 124, '2026-06-14', '07:45:07', 4777.2, 28663.2),
(1098, 124, '2026-06-15', '09:30:37', 5043.1, 30258.6),
(1099, 124, '2026-06-16', '08:43:47', 4282.6, 25695.6),
(1100, 124, '2026-06-17', '09:18:56', 5575.5, 33453),
(1101, 124, '2026-06-18', '05:33:06', 5389.2, 32335.2),
(1102, 124, '2026-06-19', '05:12:17', 2612.9, 15677.4),
(1103, 124, '2026-06-22', '06:18:43', 5000.7, 30004.2),
(1104, 124, '2026-06-23', '05:44:50', 3002.2, 18013.2),
(1105, 124, '2026-06-25', '09:02:22', 3180.6, 19083.6),
(1106, 124, '2026-06-27', '09:55:14', 6468.9, 38813.4),
(1107, 124, '2026-06-28', '09:24:15', 4969.7, 29818.2),
(1108, 124, '2026-06-29', '07:44:42', 4043.7, 24262.2),
(1109, 124, '2026-06-30', '08:24:26', 2187.9, 13127.4),
(1110, 125, '2026-06-01', '06:10:37', 4226.4, 25358.4),
(1111, 125, '2026-06-02', '05:21:29', 5384.1, 32304.6),
(1112, 125, '2026-06-03', '06:02:09', 4838.8, 29032.8),
(1113, 125, '2026-06-04', '09:03:49', 5714.5, 34287),
(1114, 125, '2026-06-05', '07:31:50', 7933.6, 47601.6),
(1115, 125, '2026-06-07', '07:04:50', 4290.7, 25744.2),
(1116, 125, '2026-06-08', '09:14:11', 4830.7, 28984.2),
(1117, 125, '2026-06-09', '09:10:26', 4082.4, 24494.4),
(1118, 125, '2026-06-10', '08:05:22', 4172.3, 25033.8),
(1119, 125, '2026-06-11', '06:42:21', 2884.8, 17308.8),
(1120, 125, '2026-06-12', '09:33:30', 4281.9, 25691.4),
(1121, 125, '2026-06-13', '05:07:42', 8663.1, 51978.6),
(1122, 125, '2026-06-15', '06:57:41', 3384, 20304),
(1123, 125, '2026-06-16', '09:15:02', 4454.8, 26728.8),
(1124, 125, '2026-06-17', '07:24:58', 4730.2, 28381.2),
(1125, 125, '2026-06-18', '05:24:16', 5184.8, 31108.8),
(1126, 125, '2026-06-19', '09:52:49', 5346.2, 32077.2),
(1127, 125, '2026-06-20', '08:31:02', 5042.7, 30256.2),
(1128, 125, '2026-06-22', '06:20:32', 3185.7, 19114.2),
(1129, 125, '2026-06-23', '05:10:49', 2329.4, 13976.4),
(1130, 125, '2026-06-24', '05:40:04', 4151.9, 24911.4),
(1131, 125, '2026-06-25', '06:55:43', 2843.1, 17058.6),
(1132, 125, '2026-06-26', '09:53:44', 4551.5, 27309),
(1133, 125, '2026-06-27', '08:41:52', 7844, 47064),
(1134, 125, '2026-06-28', '06:01:29', 5759, 34554),
(1135, 125, '2026-06-29', '05:05:04', 4867.5, 29205),
(1136, 125, '2026-06-30', '07:35:04', 2217.1, 13302.6),
(1137, 126, '2026-06-01', '10:00:41', 2281.3, 13687.8),
(1138, 126, '2026-06-09', '06:48:47', 2384.6, 14307.6),
(1139, 126, '2026-06-11', '11:54:04', 2088.3, 12529.8),
(1140, 126, '2026-06-13', '10:06:18', 1586.9, 9521.4),
(1141, 126, '2026-06-14', '08:38:05', 2531.2, 15187.2),
(1142, 126, '2026-06-15', '09:24:25', 1419.3, 8515.8),
(1143, 126, '2026-06-21', '06:30:10', 2608.7, 15652.2),
(1144, 126, '2026-06-24', '07:47:25', 1973.6, 11841.6),
(1145, 126, '2026-06-27', '10:18:40', 2552.9, 15317.4),
(1146, 126, '2026-06-28', '11:56:58', 1117, 6702),
(1147, 126, '2026-06-30', '11:41:23', 2923.8, 17542.8),
(1148, 127, '2026-06-01', '10:35:05', 2112.6, 12675.6),
(1149, 127, '2026-06-02', '11:47:57', 1470.3, 8821.8),
(1150, 127, '2026-06-04', '07:26:57', 2397.1, 14382.6),
(1151, 127, '2026-06-05', '10:09:10', 2221, 13326),
(1152, 127, '2026-06-18', '10:53:16', 1204.8, 7228.8),
(1153, 127, '2026-06-19', '07:42:51', 1227.5, 7365),
(1154, 127, '2026-06-28', '06:54:48', 2048, 12288),
(1155, 127, '2026-06-30', '10:29:41', 2851.2, 17107.2),
(1156, 128, '2026-06-03', '07:20:31', 953.6, 5721.6),
(1157, 128, '2026-06-04', '10:42:19', 1791.4, 10748.4),
(1158, 128, '2026-06-05', '07:36:36', 2325.6, 13953.6),
(1159, 128, '2026-06-07', '08:27:10', 1601.9, 9611.4),
(1160, 128, '2026-06-08', '07:50:14', 810.6, 4863.6),
(1161, 128, '2026-06-09', '11:27:17', 2366.8, 14200.8),
(1162, 128, '2026-06-10', '07:43:46', 2648.2, 15889.2),
(1163, 128, '2026-06-11', '09:29:28', 1529.4, 9176.4),
(1164, 128, '2026-06-12', '08:31:35', 1589.2, 9535.2),
(1165, 128, '2026-06-16', '11:38:05', 1039.4, 6236.4),
(1166, 128, '2026-06-19', '07:57:34', 2651.9, 15911.4),
(1167, 128, '2026-06-22', '11:56:40', 1232.2, 7393.2),
(1168, 128, '2026-06-25', '06:57:01', 968.2, 5809.2),
(1169, 128, '2026-06-28', '11:01:52', 2669.1, 16014.6),
(1170, 128, '2026-06-29', '09:49:37', 2080.2, 12481.2),
(1171, 128, '2026-06-30', '06:35:16', 1268.1, 7608.6),
(1172, 129, '2026-06-03', '06:42:15', 1600.5, 9603),
(1173, 129, '2026-06-05', '10:43:10', 2665.6, 15993.6),
(1174, 129, '2026-06-07', '07:28:10', 2465.9, 14795.4),
(1175, 129, '2026-06-08', '10:42:55', 1194.1, 7164.6),
(1176, 129, '2026-06-10', '11:46:30', 2929, 17574),
(1177, 129, '2026-06-12', '06:14:48', 2866.2, 17197.2),
(1178, 129, '2026-06-13', '06:16:23', 1872.8, 11236.8),
(1179, 129, '2026-06-15', '11:13:33', 1314.8, 7888.8),
(1180, 129, '2026-06-16', '08:24:30', 2797, 16782),
(1181, 129, '2026-06-17', '06:02:41', 2819.4, 16916.4),
(1182, 129, '2026-06-18', '11:33:40', 1513, 9078),
(1183, 129, '2026-06-19', '11:16:37', 2625.2, 15751.2),
(1184, 129, '2026-06-21', '07:24:41', 1997.6, 11985.6),
(1185, 129, '2026-06-25', '10:41:57', 1632.7, 9796.2),
(1186, 129, '2026-06-26', '10:16:24', 2638, 15828),
(1187, 129, '2026-06-29', '07:33:25', 2939.9, 17639.4),
(1188, 130, '2026-06-01', '11:17:13', 969.6, 5817.6),
(1189, 130, '2026-06-05', '07:23:38', 1130.5, 6783),
(1190, 130, '2026-06-06', '06:42:14', 2378.1, 14268.6),
(1191, 130, '2026-06-08', '08:46:07', 1712.2, 10273.2),
(1192, 130, '2026-06-12', '09:30:13', 1859.3, 11155.8),
(1193, 130, '2026-06-15', '11:53:26', 2099.7, 12598.2),
(1194, 130, '2026-06-16', '06:08:36', 849.4, 5096.4),
(1195, 130, '2026-06-17', '07:40:32', 2103.2, 12619.2),
(1196, 130, '2026-06-20', '10:09:03', 886.2, 5317.2),
(1197, 130, '2026-06-26', '07:33:25', 1166, 6996),
(1198, 130, '2026-06-27', '10:40:01', 2118.6, 12711.6),
(1199, 130, '2026-06-28', '11:42:52', 2732.7, 16396.2),
(1200, 130, '2026-06-30', '06:13:28', 1423.6, 8541.6),
(1201, 131, '2026-06-05', '06:14:24', 2112.4, 12674.4),
(1202, 131, '2026-06-06', '06:01:12', 1648, 9888),
(1203, 131, '2026-06-08', '10:43:26', 1950, 11700),
(1204, 131, '2026-06-09', '10:06:11', 2618.3, 15709.8),
(1205, 131, '2026-06-11', '10:38:02', 1846.9, 11081.4),
(1206, 131, '2026-06-14', '10:32:48', 2731.1, 16386.6),
(1207, 131, '2026-06-15', '09:42:08', 1058.5, 6351),
(1208, 131, '2026-06-16', '10:52:00', 2784.4, 16706.4),
(1209, 131, '2026-06-17', '11:41:27', 2773.3, 16639.8),
(1210, 131, '2026-06-19', '08:55:02', 1948.5, 11691),
(1211, 131, '2026-06-20', '09:14:51', 2334.8, 14008.8),
(1212, 131, '2026-06-22', '09:22:37', 1860.7, 11164.2),
(1213, 131, '2026-06-25', '11:36:06', 2570.2, 15421.2),
(1214, 131, '2026-06-28', '08:30:49', 1736.1, 10416.6),
(1215, 131, '2026-06-30', '06:18:38', 1311.5, 7869),
(1216, 132, '2026-06-01', '07:27:41', 1597, 9582),
(1217, 132, '2026-06-04', '08:54:34', 2087.8, 12526.8),
(1218, 132, '2026-06-07', '08:39:17', 1731.8, 10390.8),
(1219, 132, '2026-06-09', '09:48:13', 2982, 17892),
(1220, 132, '2026-06-11', '10:30:11', 1709.1, 10254.6),
(1221, 132, '2026-06-13', '10:30:16', 1614.5, 9687),
(1222, 132, '2026-06-14', '10:22:49', 2974.7, 17848.2),
(1223, 132, '2026-06-17', '11:08:54', 2352.1, 14112.6),
(1224, 132, '2026-06-19', '06:47:14', 2700.4, 16202.4),
(1225, 132, '2026-06-20', '11:10:06', 1782.5, 10695),
(1226, 132, '2026-06-22', '09:50:21', 1271.8, 7630.8),
(1227, 132, '2026-06-23', '10:44:43', 2561.9, 15371.4),
(1228, 132, '2026-06-24', '07:24:40', 2354.9, 14129.4),
(1229, 132, '2026-06-25', '06:52:09', 811.6, 4869.6),
(1230, 132, '2026-06-27', '10:27:05', 1837.7, 11026.2),
(1231, 132, '2026-06-28', '07:23:05', 941, 5646),
(1232, 133, '2026-06-10', '06:49:52', 2919.8, 17518.8),
(1233, 133, '2026-06-13', '09:28:00', 1185.6, 7113.6),
(1234, 133, '2026-06-17', '11:59:51', 1243.8, 7462.8),
(1235, 133, '2026-06-20', '07:02:50', 1939.9, 11639.4),
(1236, 133, '2026-06-21', '10:44:14', 2118.9, 12713.4),
(1237, 133, '2026-06-23', '11:02:23', 2153.4, 12920.4),
(1238, 133, '2026-06-24', '06:10:05', 1326.4, 7958.4),
(1239, 133, '2026-06-29', '09:22:42', 2993, 17958),
(1240, 134, '2026-06-01', '08:14:38', 2919.2, 17515.2),
(1241, 134, '2026-06-03', '09:59:25', 2918.7, 17512.2),
(1242, 134, '2026-06-07', '08:11:26', 2064.8, 12388.8),
(1243, 134, '2026-06-10', '10:04:32', 1913.7, 11482.2),
(1244, 134, '2026-06-12', '06:51:32', 1447.4, 8684.4),
(1245, 134, '2026-06-13', '10:52:50', 2904.8, 17428.8),
(1246, 134, '2026-06-17', '11:28:24', 2064.8, 12388.8),
(1247, 134, '2026-06-18', '07:48:21', 2039, 12234),
(1248, 134, '2026-06-19', '09:43:29', 2914.7, 17488.2),
(1249, 134, '2026-06-21', '06:30:07', 2772.4, 16634.4),
(1250, 134, '2026-06-23', '09:40:50', 1367.2, 8203.2),
(1251, 134, '2026-06-24', '11:44:14', 2987.2, 17923.2),
(1252, 134, '2026-06-25', '09:22:33', 2560.4, 15362.4),
(1253, 134, '2026-06-29', '11:53:16', 1978.4, 11870.4),
(1254, 135, '2026-06-03', '10:17:11', 1577.8, 9466.8),
(1255, 135, '2026-06-06', '11:59:58', 2883.7, 17302.2),
(1256, 135, '2026-06-10', '11:12:15', 1218.4, 7310.4),
(1257, 135, '2026-06-11', '08:13:14', 2417.9, 14507.4),
(1258, 135, '2026-06-13', '07:53:39', 1246.1, 7476.6),
(1259, 135, '2026-06-16', '06:07:58', 1583.3, 9499.8),
(1260, 135, '2026-06-18', '11:31:39', 972.7, 5836.2),
(1261, 135, '2026-06-22', '10:02:54', 814.6, 4887.6),
(1262, 135, '2026-06-24', '10:20:31', 1861, 11166),
(1263, 135, '2026-06-25', '10:55:17', 2775.9, 16655.4),
(1264, 135, '2026-06-29', '10:17:25', 1879.8, 11278.8),
(1265, 136, '2026-06-02', '11:49:11', 1666.2, 9997.2),
(1266, 136, '2026-06-05', '06:44:33', 1805.8, 10834.8),
(1267, 136, '2026-06-12', '11:00:00', 1812.2, 10873.2),
(1268, 136, '2026-06-14', '09:37:06', 2283, 13698),
(1269, 136, '2026-06-16', '10:55:16', 1516, 9096),
(1270, 136, '2026-06-17', '08:15:17', 1211.7, 7270.2),
(1271, 136, '2026-06-18', '10:21:23', 1837, 11022),
(1272, 136, '2026-06-19', '09:13:26', 1204.6, 7227.6),
(1273, 136, '2026-06-25', '08:23:54', 2341.6, 14049.6),
(1274, 136, '2026-06-26', '09:11:36', 1681.3, 10087.8),
(1275, 136, '2026-06-27', '10:43:14', 1088.5, 6531),
(1276, 137, '2026-06-05', '11:09:30', 2560.1, 15360.6),
(1277, 137, '2026-06-07', '07:26:31', 2572.5, 15435),
(1278, 137, '2026-06-08', '11:33:34', 1095.8, 6574.8),
(1279, 137, '2026-06-09', '09:19:16', 2385.2, 14311.2),
(1280, 137, '2026-06-13', '10:03:25', 2036.7, 12220.2),
(1281, 137, '2026-06-14', '07:03:13', 1017.7, 6106.2),
(1282, 137, '2026-06-18', '09:53:40', 2590.4, 15542.4),
(1283, 137, '2026-06-24', '11:21:16', 1011.9, 6071.4),
(1284, 137, '2026-06-26', '10:35:59', 1594.1, 9564.6),
(1285, 138, '2026-06-01', '08:22:20', 2954.6, 17727.6),
(1286, 138, '2026-06-04', '09:49:47', 2281, 13686),
(1287, 138, '2026-06-06', '06:24:39', 1783.2, 10699.2),
(1288, 138, '2026-06-07', '11:09:55', 1430.4, 8582.4),
(1289, 138, '2026-06-12', '08:26:40', 1168.7, 7012.2),
(1290, 138, '2026-06-14', '09:54:58', 2147.1, 12882.6),
(1291, 138, '2026-06-18', '07:21:14', 957, 5742),
(1292, 138, '2026-06-19', '11:18:45', 1489.7, 8938.2),
(1293, 138, '2026-06-20', '11:25:17', 1388.4, 8330.4),
(1294, 138, '2026-06-22', '08:47:37', 2752.9, 16517.4),
(1295, 138, '2026-06-25', '09:26:10', 1946.1, 11676.6),
(1296, 138, '2026-06-30', '06:08:46', 1204.5, 7227),
(1297, 139, '2026-06-03', '09:35:03', 940.3, 5641.8),
(1298, 139, '2026-06-04', '09:33:48', 858, 5148),
(1299, 139, '2026-06-06', '06:16:39', 2991.2, 17947.2),
(1300, 139, '2026-06-07', '11:59:56', 1141.6, 6849.6),
(1301, 139, '2026-06-09', '07:15:47', 1657.7, 9946.2),
(1302, 139, '2026-06-13', '11:08:08', 1425.2, 8551.2),
(1303, 139, '2026-06-21', '07:01:02', 1958.8, 11752.8),
(1304, 139, '2026-06-22', '08:55:30', 2259.8, 13558.8),
(1305, 139, '2026-06-23', '10:59:17', 1827.8, 10966.8),
(1306, 139, '2026-06-24', '07:44:34', 2006.8, 12040.8),
(1307, 139, '2026-06-28', '10:29:40', 1189.5, 7137),
(1308, 140, '2026-06-03', '08:00:00', 1371.6, 8229.6),
(1309, 140, '2026-06-08', '07:22:18', 1951.3, 11707.8),
(1310, 140, '2026-06-10', '06:44:59', 1832.2, 10993.2),
(1311, 140, '2026-06-12', '09:19:00', 1882.2, 11293.2),
(1312, 140, '2026-06-14', '08:38:14', 2484.9, 14909.4),
(1313, 140, '2026-06-15', '10:23:12', 2552.9, 15317.4),
(1314, 140, '2026-06-16', '10:27:25', 1705.8, 10234.8),
(1315, 140, '2026-06-17', '11:47:41', 1349.8, 8098.8),
(1316, 140, '2026-06-18', '09:14:16', 1657.4, 9944.4),
(1317, 140, '2026-06-21', '11:15:33', 974.3, 5845.8),
(1318, 140, '2026-06-25', '10:51:44', 2482, 14892),
(1319, 140, '2026-06-26', '08:41:47', 2306.2, 13837.2),
(1320, 140, '2026-06-27', '08:26:12', 1970.3, 11821.8),
(1321, 140, '2026-06-29', '07:08:18', 2677.7, 16066.2),
(1322, 141, '2026-06-07', '07:03:34', 1505.4, 9032.4),
(1323, 141, '2026-06-09', '06:18:17', 848.7, 5092.2),
(1324, 141, '2026-06-15', '09:46:00', 1075.1, 6450.6),
(1325, 141, '2026-06-16', '07:00:31', 1312.2, 7873.2),
(1326, 141, '2026-06-20', '09:19:50', 1277.8, 7666.8),
(1327, 141, '2026-06-21', '08:29:44', 2558.8, 15352.8),
(1328, 141, '2026-06-23', '08:05:53', 2541.1, 15246.6),
(1329, 141, '2026-06-28', '07:03:17', 2451.3, 14707.8),
(1330, 141, '2026-06-29', '06:34:30', 2506.4, 15038.4),
(1331, 142, '2026-06-01', '09:15:47', 2496.7, 14980.2),
(1332, 142, '2026-06-04', '07:29:47', 2988, 17928),
(1333, 142, '2026-06-07', '10:42:13', 2496.2, 14977.2),
(1334, 142, '2026-06-08', '11:19:59', 1840.2, 11041.2),
(1335, 142, '2026-06-09', '11:46:02', 1510.7, 9064.2),
(1336, 142, '2026-06-13', '10:33:07', 2438.4, 14630.4),
(1337, 142, '2026-06-23', '11:19:12', 1357.3, 8143.8),
(1338, 142, '2026-06-26', '06:55:42', 1592.9, 9557.4),
(1339, 142, '2026-06-27', '06:15:40', 1279.1, 7674.6),
(1340, 142, '2026-06-29', '06:10:50', 1755.2, 10531.2),
(1341, 143, '2026-06-01', '07:10:31', 2495.8, 14974.8),
(1342, 143, '2026-06-02', '10:21:59', 1001.1, 6006.6),
(1343, 143, '2026-06-04', '11:03:03', 2933.2, 17599.2),
(1344, 143, '2026-06-05', '07:44:34', 1582.1, 9492.6),
(1345, 143, '2026-06-08', '07:31:14', 2541.2, 15247.2),
(1346, 143, '2026-06-12', '10:50:41', 1496.8, 8980.8),
(1347, 143, '2026-06-13', '09:46:12', 2464.7, 14788.2),
(1348, 143, '2026-06-16', '09:22:46', 847, 5082),
(1349, 143, '2026-06-19', '06:31:45', 1096.4, 6578.4),
(1350, 143, '2026-06-20', '08:34:44', 1762.5, 10575),
(1351, 143, '2026-06-26', '10:11:34', 1878.2, 11269.2),
(1352, 143, '2026-06-30', '11:29:17', 1564.9, 9389.4),
(1353, 144, '2026-06-01', '10:15:20', 2685, 16110),
(1354, 144, '2026-06-03', '11:34:52', 2386.2, 14317.2),
(1355, 144, '2026-06-05', '10:43:31', 1652.5, 9915),
(1356, 144, '2026-06-06', '07:39:18', 2484.6, 14907.6),
(1357, 144, '2026-06-09', '11:20:07', 1509.7, 9058.2),
(1358, 144, '2026-06-10', '11:04:02', 1011.8, 6070.8),
(1359, 144, '2026-06-12', '07:11:55', 2637.4, 15824.4),
(1360, 144, '2026-06-13', '06:31:12', 868.8, 5212.8),
(1361, 144, '2026-06-15', '10:41:53', 1017.3, 6103.8),
(1362, 144, '2026-06-17', '09:33:39', 1654.9, 9929.4),
(1363, 144, '2026-06-18', '08:03:23', 2342.9, 14057.4),
(1364, 144, '2026-06-20', '11:04:00', 1285.6, 7713.6),
(1365, 144, '2026-06-25', '07:41:31', 2846.5, 17079),
(1366, 144, '2026-06-26', '06:29:51', 2842.5, 17055),
(1367, 144, '2026-06-28', '08:35:47', 2205.6, 13233.6),
(1368, 144, '2026-06-30', '09:52:23', 2864.1, 17184.6),
(1369, 145, '2026-06-02', '07:33:06', 971.5, 5829),
(1370, 145, '2026-06-03', '07:34:24', 1022.7, 6136.2),
(1371, 145, '2026-06-09', '10:42:15', 1216.8, 7300.8),
(1372, 145, '2026-06-10', '07:35:47', 2054.1, 12324.6),
(1373, 145, '2026-06-17', '11:06:49', 2027.9, 12167.4),
(1374, 145, '2026-06-20', '08:43:29', 2205, 13230),
(1375, 145, '2026-06-24', '09:56:06', 2345.6, 14073.6),
(1376, 145, '2026-06-27', '07:35:25', 1167, 7002),
(1377, 146, '2026-06-06', '14:54:23', 1192.3, 7153.8),
(1378, 146, '2026-06-11', '15:52:46', 671.1, 4026.6),
(1379, 146, '2026-06-12', '12:36:34', 591.1, 3546.6),
(1380, 146, '2026-06-15', '17:59:47', 492.5, 2955),
(1381, 146, '2026-06-18', '16:28:25', 528.7, 3172.2),
(1382, 146, '2026-06-20', '09:18:38', 300.2, 1801.2),
(1383, 146, '2026-06-22', '11:56:19', 314.7, 1888.2),
(1384, 146, '2026-06-27', '12:13:54', 305.9, 1835.4),
(1385, 146, '2026-06-30', '13:58:35', 583.4, 3500.4),
(1386, 147, '2026-06-02', '14:56:37', 424.6, 2547.6),
(1387, 147, '2026-06-04', '13:51:19', 524.9, 3149.4),
(1388, 147, '2026-06-05', '15:36:58', 382.7, 2296.2),
(1389, 147, '2026-06-12', '10:46:20', 495.7, 2974.2),
(1390, 147, '2026-06-15', '11:31:52', 1013.6, 6081.6),
(1391, 147, '2026-06-18', '10:38:41', 1109.1, 6654.6),
(1392, 147, '2026-06-19', '15:05:49', 570.4, 3422.4),
(1393, 147, '2026-06-27', '14:22:56', 350.3, 2101.8),
(1394, 147, '2026-06-29', '15:59:55', 1035.4, 6212.4),
(1395, 148, '2026-06-08', '09:40:49', 1064.5, 6387),
(1396, 148, '2026-06-21', '09:19:33', 869, 5214),
(1397, 148, '2026-06-24', '17:36:09', 337.1, 2022.6),
(1398, 148, '2026-06-25', '12:09:03', 594.1, 3564.6),
(1399, 148, '2026-06-28', '15:28:48', 906.3, 5437.8),
(1400, 149, '2026-06-03', '16:36:47', 602.6, 3615.6),
(1401, 149, '2026-06-05', '15:16:05', 344.4, 2066.4),
(1402, 149, '2026-06-08', '15:49:44', 658.7, 3952.2),
(1403, 149, '2026-06-10', '11:30:35', 417.3, 2503.8),
(1404, 149, '2026-06-13', '15:41:36', 478.3, 2869.8),
(1405, 149, '2026-06-14', '17:15:15', 476.5, 2859),
(1406, 149, '2026-06-17', '15:20:43', 364.5, 2187),
(1407, 149, '2026-06-19', '10:07:42', 1131.7, 6790.2),
(1408, 149, '2026-06-23', '14:22:12', 672.2, 4033.2),
(1409, 150, '2026-06-01', '16:39:09', 1188.9, 7133.4),
(1410, 150, '2026-06-06', '12:12:43', 696.4, 4178.4),
(1411, 150, '2026-06-10', '10:07:47', 636.4, 3818.4),
(1412, 150, '2026-06-12', '11:55:53', 349.1, 2094.6),
(1413, 150, '2026-06-20', '09:21:44', 1038.1, 6228.6),
(1414, 150, '2026-06-21', '13:28:30', 1023.9, 6143.4),
(1415, 150, '2026-06-25', '12:47:34', 320.5, 1923),
(1416, 151, '2026-06-07', '11:44:44', 734.7, 4408.2),
(1417, 151, '2026-06-09', '15:37:57', 901.4, 5408.4),
(1418, 151, '2026-06-17', '09:16:10', 897.2, 5383.2),
(1419, 151, '2026-06-18', '12:50:44', 354.1, 2124.6),
(1420, 151, '2026-06-25', '09:29:41', 856.2, 5137.2),
(1421, 151, '2026-06-29', '10:24:42', 1150.7, 6904.2),
(1422, 152, '2026-06-01', '15:14:24', 1080.7, 6484.2),
(1423, 152, '2026-06-04', '10:57:20', 757.7, 4546.2),
(1424, 152, '2026-06-10', '17:05:11', 736.2, 4417.2),
(1425, 152, '2026-06-12', '16:35:59', 479, 2874),
(1426, 152, '2026-06-22', '09:15:59', 941.2, 5647.2),
(1427, 152, '2026-06-28', '14:31:25', 776.5, 4659),
(1428, 152, '2026-06-30', '09:22:43', 970, 5820),
(1429, 153, '2026-06-02', '15:56:52', 863.2, 5179.2),
(1430, 153, '2026-06-08', '17:17:14', 1191.3, 7147.8),
(1431, 153, '2026-06-09', '15:42:08', 436.5, 2619),
(1432, 153, '2026-06-10', '15:33:43', 379, 2274),
(1433, 153, '2026-06-12', '12:26:15', 851.2, 5107.2),
(1434, 153, '2026-06-17', '15:19:58', 815.6, 4893.6),
(1435, 153, '2026-06-21', '16:34:08', 844.8, 5068.8),
(1436, 154, '2026-06-05', '13:44:45', 1076.3, 6457.8),
(1437, 154, '2026-06-07', '11:27:58', 1108.8, 6652.8),
(1438, 154, '2026-06-18', '11:41:59', 1178.2, 7069.2),
(1439, 154, '2026-06-19', '11:20:04', 808.4, 4850.4),
(1440, 154, '2026-06-21', '10:11:20', 801.6, 4809.6),
(1441, 154, '2026-06-22', '11:46:01', 1055.6, 6333.6),
(1442, 155, '2026-06-10', '13:09:49', 1139.9, 6839.4),
(1443, 155, '2026-06-14', '11:11:01', 469.1, 2814.6),
(1444, 155, '2026-06-15', '13:38:36', 986.2, 5917.2),
(1445, 155, '2026-06-21', '12:14:43', 851.1, 5106.6),
(1446, 155, '2026-06-24', '10:44:49', 323.5, 1941),
(1447, 155, '2026-06-29', '17:54:38', 728.9, 4373.4),
(1448, 155, '2026-06-30', '14:11:54', 721.9, 4331.4),
(1449, 156, '2026-06-02', '09:59:17', 988.1, 5928.6),
(1450, 156, '2026-06-05', '12:47:42', 1155.2, 6931.2),
(1451, 156, '2026-06-06', '12:04:11', 1189.4, 7136.4),
(1452, 156, '2026-06-07', '16:55:39', 1134.4, 6806.4),
(1453, 156, '2026-06-08', '14:55:29', 740.9, 4445.4),
(1454, 156, '2026-06-14', '15:25:49', 1098.8, 6592.8),
(1455, 156, '2026-06-16', '15:46:20', 337.6, 2025.6),
(1456, 156, '2026-06-30', '17:33:41', 654.7, 3928.2),
(1457, 157, '2026-06-02', '09:35:24', 656.1, 3936.6),
(1458, 157, '2026-06-04', '09:12:18', 764.5, 4587),
(1459, 157, '2026-06-08', '13:49:52', 695.6, 4173.6),
(1460, 157, '2026-06-15', '11:27:18', 557.3, 3343.8),
(1461, 157, '2026-06-17', '09:44:33', 851.8, 5110.8),
(1462, 157, '2026-06-18', '16:53:41', 1113.3, 6679.8),
(1463, 157, '2026-06-26', '17:07:11', 706.5, 4239),
(1464, 157, '2026-06-28', '17:08:25', 1000.9, 6005.4),
(1465, 157, '2026-06-29', '16:01:11', 672.2, 4033.2),
(1466, 157, '2026-06-30', '12:56:29', 708.3, 4249.8),
(1467, 158, '2026-06-09', '11:45:46', 940.3, 5641.8),
(1468, 158, '2026-06-11', '10:45:28', 411.2, 2467.2),
(1469, 158, '2026-06-21', '10:33:45', 870.7, 5224.2),
(1470, 158, '2026-06-23', '17:39:10', 645.7, 3874.2),
(1471, 158, '2026-06-30', '15:02:49', 640.8, 3844.8),
(1472, 159, '2026-06-05', '11:49:45', 1081.9, 6491.4),
(1473, 159, '2026-06-06', '13:19:46', 346.2, 2077.2),
(1474, 159, '2026-06-11', '16:18:40', 991.8, 5950.8),
(1475, 159, '2026-06-19', '11:12:00', 462.6, 2775.6),
(1476, 159, '2026-06-22', '13:00:29', 860.3, 5161.8),
(1477, 159, '2026-06-30', '16:34:51', 747.9, 4487.4),
(1478, 160, '2026-06-07', '16:29:26', 830, 4980),
(1479, 160, '2026-06-08', '09:15:56', 697.7, 4186.2),
(1480, 160, '2026-06-16', '17:52:52', 792.6, 4755.6),
(1481, 160, '2026-06-20', '11:09:03', 486.9, 2921.4),
(1482, 160, '2026-06-29', '09:09:54', 887.9, 5327.4),
(1483, 161, '2026-06-10', '10:03:06', 598, 3588),
(1484, 161, '2026-06-19', '11:10:43', 675.3, 4051.8),
(1485, 161, '2026-06-20', '17:11:29', 555.9, 3335.4),
(1486, 161, '2026-06-22', '14:59:02', 974.4, 5846.4),
(1487, 161, '2026-06-27', '13:20:23', 383.8, 2302.8),
(1488, 162, '2026-06-03', '13:21:33', 421.1, 2526.6),
(1489, 162, '2026-06-10', '12:44:13', 672.4, 4034.4),
(1490, 162, '2026-06-14', '10:36:46', 850.8, 5104.8),
(1491, 162, '2026-06-16', '17:05:30', 1181.4, 7088.4),
(1492, 162, '2026-06-18', '13:27:38', 951.7, 5710.2),
(1493, 162, '2026-06-25', '13:33:36', 1063, 6378),
(1494, 162, '2026-06-27', '14:59:08', 1195.5, 7173),
(1495, 162, '2026-06-29', '16:33:46', 852.9, 5117.4),
(1496, 163, '2026-06-01', '16:40:50', 406.4, 2438.4),
(1497, 163, '2026-06-06', '12:51:39', 406.1, 2436.6),
(1498, 163, '2026-06-07', '15:02:21', 1199.1, 7194.6),
(1499, 163, '2026-06-08', '12:00:40', 614.7, 3688.2),
(1500, 163, '2026-06-10', '13:16:50', 481.1, 2886.6),
(1501, 163, '2026-06-16', '13:32:35', 361.1, 2166.6),
(1502, 163, '2026-06-20', '09:07:43', 591.5, 3549),
(1503, 163, '2026-06-23', '15:46:36', 600, 3600),
(1504, 163, '2026-06-26', '09:53:11', 854.4, 5126.4),
(1505, 163, '2026-06-30', '14:59:43', 474.6, 2847.6),
(1506, 164, '2026-06-02', '17:57:21', 864.5, 5187),
(1507, 164, '2026-06-05', '15:59:47', 716.2, 4297.2),
(1508, 164, '2026-06-16', '17:19:36', 350.4, 2102.4),
(1509, 164, '2026-06-21', '14:35:34', 952.5, 5715),
(1510, 164, '2026-06-25', '14:51:58', 316.8, 1900.8),
(1511, 164, '2026-06-26', '14:04:09', 1099.2, 6595.2),
(1512, 164, '2026-06-29', '09:21:24', 552.4, 3314.4),
(1513, 164, '2026-06-30', '11:36:38', 863.9, 5183.4),
(1514, 165, '2026-06-04', '13:26:05', 938.9, 5633.4),
(1515, 165, '2026-06-06', '12:23:28', 747.3, 4483.8),
(1516, 165, '2026-06-10', '13:13:33', 1046.5, 6279),
(1517, 165, '2026-06-11', '10:23:50', 572.1, 3432.6),
(1518, 165, '2026-06-20', '12:58:05', 333.7, 2002.2),
(1519, 165, '2026-06-23', '09:51:30', 699.4, 4196.4),
(1520, 165, '2026-06-25', '11:12:21', 1114.5, 6687),
(1521, 165, '2026-06-26', '17:19:49', 1131.3, 6787.8),
(1522, 166, '2026-06-04', '09:29:24', 484.7, 2908.2),
(1523, 166, '2026-06-05', '17:07:00', 942.3, 5653.8),
(1524, 166, '2026-06-17', '09:43:54', 579.9, 3479.4),
(1525, 166, '2026-06-22', '10:21:29', 834.9, 5009.4),
(1526, 166, '2026-06-25', '10:33:49', 1100.3, 6601.8),
(1527, 166, '2026-06-28', '13:01:36', 893.1, 5358.6),
(1528, 166, '2026-06-30', '12:20:12', 982.6, 5895.6),
(1529, 167, '2026-06-09', '13:09:10', 904, 5424),
(1530, 167, '2026-06-10', '09:39:35', 546.3, 3277.8),
(1531, 167, '2026-06-11', '12:34:22', 762.7, 4576.2),
(1532, 167, '2026-06-15', '13:09:45', 794.4, 4766.4),
(1533, 167, '2026-06-18', '12:10:04', 1023.6, 6141.6),
(1534, 167, '2026-06-25', '14:34:28', 580.2, 3481.2),
(1535, 168, '2026-06-01', '15:03:05', 345.4, 2072.4),
(1536, 168, '2026-06-05', '11:45:38', 683.8, 4102.8),
(1537, 168, '2026-06-16', '16:39:22', 1102.1, 6612.6),
(1538, 168, '2026-06-22', '12:45:48', 581.2, 3487.2),
(1539, 168, '2026-06-29', '17:05:59', 903.8, 5422.8),
(1540, 169, '2026-06-03', '16:30:14', 710, 4260),
(1541, 169, '2026-06-04', '11:55:57', 1152.7, 6916.2),
(1542, 169, '2026-06-05', '14:25:11', 855.2, 5131.2),
(1543, 169, '2026-06-15', '14:50:55', 929.7, 5578.2),
(1544, 169, '2026-06-19', '16:31:01', 1094.2, 6565.2),
(1545, 169, '2026-06-23', '10:22:30', 358.8, 2152.8),
(1546, 169, '2026-06-26', '11:18:49', 715.1, 4290.6),
(1547, 169, '2026-06-27', '11:32:06', 613.8, 3682.8),
(1548, 170, '2026-06-03', '17:29:25', 1013.2, 6079.2),
(1549, 170, '2026-06-04', '12:39:15', 831.5, 4989),
(1550, 170, '2026-06-11', '16:24:04', 793.2, 4759.2),
(1551, 170, '2026-06-18', '15:50:27', 606.6, 3639.6),
(1552, 170, '2026-06-21', '14:34:44', 810.5, 4863),
(1553, 170, '2026-06-23', '10:47:59', 512.5, 3075),
(1554, 170, '2026-06-26', '16:07:37', 940.7, 5644.2),
(1555, 170, '2026-06-27', '14:35:06', 836.5, 5019),
(1556, 171, '2026-06-03', '19:49:52', 143.5, 861),
(1557, 171, '2026-06-06', '17:41:42', 251.6, 1509.6),
(1558, 171, '2026-06-10', '13:52:08', 124.6, 747.6),
(1559, 171, '2026-06-13', '20:51:00', 454.9, 2729.4),
(1560, 171, '2026-06-20', '20:09:28', 402.8, 2416.8),
(1561, 172, '2026-06-13', '20:56:20', 178.3, 1069.8),
(1562, 172, '2026-06-15', '20:19:58', 219.9, 1319.4),
(1563, 172, '2026-06-19', '16:45:58', 477.3, 2863.8),
(1564, 172, '2026-06-20', '11:37:00', 237.7, 1426.2),
(1565, 173, '2026-06-02', '10:00:45', 460.4, 2762.4),
(1566, 173, '2026-06-05', '15:07:55', 324, 1944),
(1567, 173, '2026-06-10', '10:15:27', 212.9, 1277.4),
(1568, 173, '2026-06-12', '16:40:20', 380.9, 2285.4),
(1569, 173, '2026-06-28', '16:24:27', 384.7, 2308.2),
(1570, 174, '2026-06-06', '18:24:53', 155.6, 933.6),
(1571, 174, '2026-06-16', '16:09:18', 469.8, 2818.8),
(1572, 174, '2026-06-22', '20:08:08', 499, 2994),
(1573, 175, '2026-06-03', '17:42:27', 106.3, 637.8),
(1574, 175, '2026-06-21', '12:05:08', 490, 2940),
(1575, 176, '2026-06-15', '16:39:11', 341.8, 2050.8),
(1576, 176, '2026-06-23', '16:35:52', 281.8, 1690.8),
(1577, 176, '2026-06-26', '15:14:11', 280, 1680),
(1578, 176, '2026-06-28', '10:36:31', 269.9, 1619.4),
(1579, 176, '2026-06-29', '13:45:32', 438.7, 2632.2),
(1580, 177, '2026-06-14', '10:36:30', 246.8, 1480.8),
(1581, 177, '2026-06-18', '11:37:30', 382, 2292),
(1582, 177, '2026-06-19', '11:09:46', 484.7, 2908.2),
(1583, 177, '2026-06-30', '14:29:33', 392.5, 2355),
(1584, 178, '2026-06-17', '13:30:40', 344, 2064),
(1585, 178, '2026-06-29', '20:04:43', 396.7, 2380.2),
(1586, 179, '2026-06-02', '10:30:29', 314, 1884),
(1587, 179, '2026-06-11', '17:36:46', 305.1, 1830.6),
(1588, 179, '2026-06-20', '15:51:18', 232.6, 1395.6),
(1589, 179, '2026-06-29', '10:44:59', 215.7, 1294.2),
(1590, 180, '2026-06-09', '17:37:10', 124.6, 747.6),
(1591, 180, '2026-06-19', '20:18:51', 329.1, 1974.6),
(1592, 180, '2026-06-24', '10:18:31', 395, 2370),
(1593, 180, '2026-06-26', '18:04:54', 133, 798),
(1594, 181, '2026-06-05', '11:38:11', 202.8, 1216.8),
(1595, 181, '2026-06-09', '12:42:28', 464.1, 2784.6),
(1596, 181, '2026-06-20', '12:16:50', 247.9, 1487.4),
(1597, 181, '2026-06-28', '17:11:51', 380.3, 2281.8),
(1598, 182, '2026-06-03', '19:59:52', 486.9, 2921.4),
(1599, 182, '2026-06-11', '17:48:26', 161.7, 970.2),
(1600, 183, '2026-06-08', '19:46:53', 166.9, 1001.4),
(1601, 183, '2026-06-15', '20:16:48', 238, 1428),
(1602, 183, '2026-06-21', '10:10:29', 427.8, 2566.8),
(1603, 183, '2026-06-22', '14:30:47', 259.5, 1557),
(1604, 183, '2026-06-24', '18:14:24', 479.3, 2875.8),
(1605, 184, '2026-06-05', '14:59:51', 273.9, 1643.4),
(1606, 184, '2026-06-09', '20:20:33', 279.5, 1677),
(1607, 184, '2026-06-16', '10:06:58', 373.2, 2239.2),
(1608, 184, '2026-06-17', '15:54:27', 312.5, 1875),
(1609, 184, '2026-06-28', '20:54:17', 344.2, 2065.2),
(1610, 185, '2026-06-04', '17:49:43', 333.7, 2002.2),
(1611, 185, '2026-06-09', '20:37:49', 399.6, 2397.6),
(1612, 185, '2026-06-21', '15:43:44', 178, 1068),
(1613, 185, '2026-06-26', '15:35:00', 497.3, 2983.8),
(1614, 186, '2026-06-03', '11:33:06', 104.8, 628.8),
(1615, 186, '2026-06-27', '15:14:46', 374.2, 2245.2),
(1616, 187, '2026-06-01', '10:38:42', 347.8, 2086.8),
(1617, 187, '2026-06-02', '13:38:40', 457.6, 2745.6),
(1618, 187, '2026-06-07', '11:05:54', 148.7, 892.2),
(1619, 187, '2026-06-09', '16:42:48', 341.9, 2051.4),
(1620, 188, '2026-06-04', '14:29:42', 173.7, 1042.2),
(1621, 188, '2026-06-23', '20:29:59', 474.5, 2847),
(1622, 188, '2026-06-29', '16:44:57', 498.1, 2988.6),
(1623, 189, '2026-06-03', '10:24:24', 210.9, 1265.4),
(1624, 189, '2026-06-06', '10:16:52', 233.1, 1398.6),
(1625, 189, '2026-06-09', '17:04:31', 205.9, 1235.4),
(1626, 189, '2026-06-25', '13:39:25', 491.8, 2950.8),
(1627, 190, '2026-06-04', '16:13:39', 157.5, 945),
(1628, 190, '2026-06-16', '17:45:16', 357.3, 2143.8),
(1629, 190, '2026-06-21', '11:04:36', 141.3, 847.8),
(1630, 191, '2026-06-01', '20:40:00', 299.1, 1794.6),
(1631, 191, '2026-06-15', '20:24:17', 473.2, 2839.2),
(1632, 191, '2026-06-25', '15:57:25', 160.6, 963.6),
(1633, 191, '2026-06-29', '18:45:49', 329.9, 1979.4),
(1634, 192, '2026-06-13', '11:34:14', 412.4, 2474.4),
(1635, 192, '2026-06-14', '17:07:36', 101.3, 607.8),
(1636, 192, '2026-06-16', '15:21:43', 314.1, 1884.6),
(1637, 192, '2026-06-24', '10:40:41', 221.1, 1326.6),
(1638, 192, '2026-06-28', '18:54:21', 136.3, 817.8),
(1639, 193, '2026-06-15', '14:41:12', 404.2, 2425.2),
(1640, 193, '2026-06-27', '10:24:42', 170.6, 1023.6),
(1641, 194, '2026-06-10', '20:44:22', 458.6, 2751.6),
(1642, 194, '2026-06-13', '20:28:47', 294.6, 1767.6),
(1643, 194, '2026-06-23', '10:12:01', 175.8, 1054.8),
(1644, 195, '2026-06-03', '20:19:31', 417.1, 2502.6),
(1645, 195, '2026-06-13', '17:01:02', 313.6, 1881.6),
(1646, 195, '2026-06-16', '15:50:46', 235.7, 1414.2),
(1647, 196, '2026-06-13', '19:41:42', 79.5, 477),
(1648, 197, '2026-06-22', '09:47:37', 268.6, 1611.6),
(1649, 197, '2026-06-28', '08:02:47', 108.2, 649.2),
(1650, 198, '2026-06-16', '14:58:58', 213.5, 1281),
(1651, 199, '2026-06-08', '09:00:11', 225.3, 1351.8),
(1652, 200, '2026-06-29', '19:06:29', 126.8, 760.8),
(1653, 201, '2026-06-27', '20:52:06', 197.8, 1186.8),
(1654, 202, '2026-06-16', '16:14:04', 198.7, 1192.2),
(1655, 203, '2026-06-14', '20:47:43', 134.3, 805.8),
(1656, 204, '2026-06-04', '16:34:08', 294, 1764),
(1657, 204, '2026-06-11', '19:13:48', 130.4, 782.4),
(1658, 205, '2026-06-19', '08:07:17', 93.4, 560.4),
(1659, 206, '2026-06-25', '18:23:35', 153.8, 922.8),
(1660, 207, '2026-06-15', '16:02:08', 110.9, 665.4),
(1661, 208, '2026-06-26', '16:24:49', 261.8, 1570.8),
(1662, 209, '2026-06-01', '08:00:00', 269.9, 1619.4),
(1663, 210, '2026-06-30', '17:37:56', 72.3, 433.8);

-- --------------------------------------------------------

--
-- Struktur dari tabel `tarik_dana`
--

CREATE TABLE `tarik_dana` (
  `id_tarik_dana` bigint NOT NULL,
  `id_pelanggan` bigint NOT NULL,
  `tgl_tarik_dana` date NOT NULL,
  `waktu_tarik_dana` time NOT NULL,
  `qty_tarik_dana` float DEFAULT NULL COMMENT 'Jumlah/quantity penarikan',
  `nominal_tarik_dana` float NOT NULL COMMENT 'Nominal uang yang ditarik'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `usaha`
--

CREATE TABLE `usaha` (
  `id_usaha` bigint NOT NULL,
  `id_pelanggan` bigint NOT NULL,
  `nm_usaha` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `alamat_usaha` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `user`
--

CREATE TABLE `user` (
  `id_user` bigint NOT NULL,
  `id_pelanggan` bigint DEFAULT NULL,
  `username` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Hashed password',
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `user`
--

INSERT INTO `user` (`id_user`, `id_pelanggan`, `username`, `password`, `email`, `role`) VALUES
(1, NULL, 'admin', '$2b$12$dmHzbcToNkKAbLxTAW3R5uZFQ5ON7TR9kjzLfQFHB1oWCZDRO.hkG', 'admin@smartwaste.id', 'admin'),
(106, 111, 'nurhartono0', '$2b$12$vNJfZMBusnraU2damUZsJOidIB0nft.T7QDh579AE1Vi74YNg4pDS', 'nur.hartono0@smartwaste.com', 'pelanggan'),
(107, 112, 'jokohartono1', '$2b$12$zu22OTAOeTU7JMXwOCMhvuCpX7szepEYshOwYJMgTdrMg.bcvcB/a', 'joko.hartono1@smartwaste.com', 'pelanggan'),
(108, 113, 'dwihandayani2', '$2b$12$wwKMq5h/qhh6N8Fz6gwQJuIg6Had1IqdCqJ7nykLVb3gac5zk4ovG', 'dwi.handayani2@smartwaste.com', 'pelanggan'),
(109, 114, 'nanautami3', '$2b$12$YWp6uC7xgaxGDKIQKICAsOqtPUM8B7H8Y1b5g6vItuqAsr3yqvM1e', 'nana.utami3@smartwaste.com', 'pelanggan'),
(110, 115, 'pujipuspitasari4', '$2b$12$p/V.0/GQRU7f/9.QIESz8uqAoE3GNIUBRF3tTVi675PB8w/LMf7li', 'puji.puspitasari4@smartwaste.com', 'pelanggan'),
(111, 116, 'nenisusilowati5', '$2b$12$V2vs0B9ardLkdj0hoPsoQeKIDTZTGKfG34keZ7zlwrnDLdIAyUhbq', 'neni.susilowati5@smartwaste.com', 'pelanggan'),
(112, 117, 'sigitgunawan6', '$2b$12$FqRr/VRxTmqgDshb5bj7U.D4JUTU5miEH9hbEnC4pWWHf3ZGC3TnG', 'sigit.gunawan6@smartwaste.com', 'pelanggan'),
(113, 118, 'dediwibowo7', '$2b$12$PQlmBh5e9S3E2RTLiFBQneKwIDJpuqVlFeGrEVQVw/Qm/Kwxl3EZy', 'dedi.wibowo7@smartwaste.com', 'pelanggan'),
(114, 119, 'wahyudamayanti8', '$2b$12$.bdVwSheN2tel24s80Z12uGbq30QrUOkUNVw5P3OTN74nFVbU13nG', 'wahyu.damayanti8@smartwaste.com', 'pelanggan'),
(115, 120, 'putrianwar9', '$2b$12$cweo23o51JqiJa/CH.lGHe1MKw3Wrk9TeAWxDYnamccEDz3HPJIOS', 'putri.anwar9@smartwaste.com', 'pelanggan'),
(116, 121, 'mayasantoso10', '$2b$12$zM.gGmQE3OiqaY8vID4F9euiNYX3LJROYQmavlT.sGSVaTm8LOnNe', 'maya.santoso10@smartwaste.com', 'pelanggan'),
(117, 122, 'dimassafitri11', '$2b$12$8R2e4f6VRDMwQgwMIIwrROjZsvr51stgNUEFncXFLmPOFvxaSjDSy', 'dimas.safitri11@smartwaste.com', 'pelanggan'),
(118, 123, 'yusufsetiawan12', '$2b$12$Wnx2qBrVkrny1IJvQjxm8.Yz4peZAghGyWMfsrfLynvYJtU/jFOJq', 'yusuf.setiawan12@smartwaste.com', 'pelanggan'),
(119, 124, 'fajarmulyani13', '$2b$12$ZoyvAuGUQ.bAJYhg9aGFF.jEyARBF8bulrygmuMai.ri8oF4Batq6', 'fajar.mulyani13@smartwaste.com', 'pelanggan'),
(120, 125, 'tutiprasetyo14', '$2b$12$Bm3GSKt6ixXN/JVFHcGuFOgLJh8HiwRZLlA3EIrQTpD/7XrgcKHBq', 'tuti.prasetyo14@smartwaste.com', 'pelanggan'),
(121, 126, 'dewikusumawardani15', '$2b$12$UyA7/K32Rw.6FObMerhC6e64mkwsbJymyPCL6tqA0X8vgf8POnCWm', 'dewi.kusumawardani15@smartwaste.com', 'pelanggan'),
(122, 127, 'nenipratama16', '$2b$12$3HKyPWNgqoSToUfSP0hCs.0ORewYYmSAFqQBgz/pOqWSr.X7aIDcS', 'neni.pratama16@smartwaste.com', 'pelanggan'),
(123, 128, 'dedifebriana17', '$2b$12$Quhy5kW.8CZ2FNxmzXg9z.cAKwNg5UoRsplxNxLrGPF8RQbSyjX1W', 'dedi.febriana17@smartwaste.com', 'pelanggan'),
(124, 129, 'wulankusumawardani18', '$2b$12$byup6sfl1H0iiu3pNu/Em.DZcCU889cmOD2k0j8fQLj/DgEFG5d0q', 'wulan.kusumawardani18@smartwaste.com', 'pelanggan'),
(125, 130, 'wawanramadhan19', '$2b$12$tIJtxZSmdV0r6wNwjtmoNOuAoGVvSrXOX97AeZT/36zynZsfJW9tK', 'wawan.ramadhan19@smartwaste.com', 'pelanggan'),
(126, 131, 'dedisaputra20', '$2b$12$l31ddebkORGHjWcAnHeabOYJdzwJOmjgFtvOyIoitY9/F59wHJCKO', 'dedi.saputra20@smartwaste.com', 'pelanggan'),
(127, 132, 'sigitdamayanti21', '$2b$12$51gjbp.HERJaFJ7iCOJQ/uU2bp41/xyjLGvBef8rIVc4WOkmCWA.u', 'sigit.damayanti21@smartwaste.com', 'pelanggan'),
(128, 133, 'jokosusilowati22', '$2b$12$D8ohksGrlOLeLMygdBEpTueXjbvaIZ/KO6sIUXIY79lUOZd8hpsR6', 'joko.susilowati22@smartwaste.com', 'pelanggan'),
(129, 134, 'larashandayani23', '$2b$12$H0kaSJIRjjWdlcPKVkg66.c3zuvJP9ZJRaBXmR.dQHUP1EMYnZnNO', 'laras.handayani23@smartwaste.com', 'pelanggan'),
(130, 135, 'kartinimulyani24', '$2b$12$vIsOAAHz2yV4ax4/2pY2vulhMPjaSGH42zZ/2OI/KSpfx7TQU5V16', 'kartini.mulyani24@smartwaste.com', 'pelanggan'),
(131, 136, 'teguhwibowo25', '$2b$12$n74iywASBL56ddlmFdOv1euhFlgNU6Cw61AmbX6ha.lFIeSfTmYp2', 'teguh.wibowo25@smartwaste.com', 'pelanggan'),
(132, 137, 'ningsihwibowo26', '$2b$12$x4VJFdGRFN0oNtsOGIbBwuHFvNOhKuPkZWKdgqgegMQJOVf2J47zG', 'ningsih.wibowo26@smartwaste.com', 'pelanggan'),
(133, 138, 'hadigunawan27', '$2b$12$s.aR6jfnn0SOUYtbGZP2hOyAafsSCFjtLoCmIiitSfW92N7hZ36QW', 'hadi.gunawan27@smartwaste.com', 'pelanggan'),
(134, 139, 'rudifebriana28', '$2b$12$PN6nmq7rrjOdrGbhlU6rMeGmqrUVniX/9zLOlvPFpab0nLN5Fxuha', 'rudi.febriana28@smartwaste.com', 'pelanggan'),
(135, 140, 'wahyupertiwi29', '$2b$12$Kk2HBEawY0U/YtMi.DSK6OifeieEefhjvFVj5VqMHc2YCtd6VpTYi', 'wahyu.pertiwi29@smartwaste.com', 'pelanggan'),
(136, 141, 'fajarmulyono30', '$2b$12$aicyiL8daMNFnrBEfcr1F.3v0oADttiNqgadclPu8PNPOT1QkegdG', 'fajar.mulyono30@smartwaste.com', 'pelanggan'),
(137, 142, 'budisantoso31', '$2b$12$6ObvVvWVuqotviOfynEIyOXFyROY5R4U6bR7eMwF7G3qGMOSYKt12', 'budi.santoso31@smartwaste.com', 'pelanggan'),
(138, 143, 'nurkurniawan32', '$2b$12$XRubTSzplC3FDF1VReYenePLKTnWoUCZJeNW5VMhi290W5iya3a1C', 'nur.kurniawan32@smartwaste.com', 'pelanggan'),
(139, 144, 'wulannovita33', '$2b$12$gVXRaAM6s5q9mf9d2iN3tu/6PahfQnNGX870T17FlAJbgSZp8P8K2', 'wulan.novita33@smartwaste.com', 'pelanggan'),
(140, 145, 'suryamulyani34', '$2b$12$8Qw3ZyyMo1gDSpLxeY5Vl.x/LbWlEICA7rLkBiYcgAtSQ5lwnAygy', 'surya.mulyani34@smartwaste.com', 'pelanggan'),
(141, 146, 'rudimulyani35', '$2b$12$/qDaljHUWKqRDj1mt1KBxe4cYVM2GraSizPEewcDPCwPtPF5kjvS6', 'rudi.mulyani35@smartwaste.com', 'pelanggan'),
(142, 147, 'dedipurnomo36', '$2b$12$cpT4HGUUy3ror9cWxQE0qeiIMZDRdRBCqTcSQL0m2oTRnG.g5zljO', 'dedi.purnomo36@smartwaste.com', 'pelanggan'),
(143, 148, 'laraspangestu37', '$2b$12$fxcOVvdSPxhDqvkpOVHhNO9KCKrpx6DV4zV6O7q6/mUeytRe9Icv.', 'laras.pangestu37@smartwaste.com', 'pelanggan'),
(144, 149, 'larassyahputra38', '$2b$12$SST2GjGJCJSVdv4.4J/0V.pick6mofhmcknL4O7BGniIsBHW0cGOi', 'laras.syahputra38@smartwaste.com', 'pelanggan'),
(145, 150, 'sarianggraini39', '$2b$12$63fI5FnHSSQkrll543aUx.v5CGqIHQCW.JwUvIQJorpluoSS1742y', 'sari.anggraini39@smartwaste.com', 'pelanggan'),
(146, 151, 'nurpuspitasari40', '$2b$12$VLDOZicL/Xgz.3kPt9Sj3.N34hmZtobOtml4nHJ4QNCRAKR5/ha6u', 'nur.puspitasari40@smartwaste.com', 'pelanggan'),
(147, 152, 'suryawijaya41', '$2b$12$7oyi0Ind4O/nJkrhfZnNGui5kqcDOTqZ6UUTiDpjK3xFX3D5jDLw.', 'surya.wijaya41@smartwaste.com', 'pelanggan'),
(148, 153, 'budikurniawan42', '$2b$12$Whc3R9xBLrTmIpvod59pGOdgi.haTHiltNAXaeT7fHtd430ZrfwcK', 'budi.kurniawan42@smartwaste.com', 'pelanggan'),
(149, 154, 'sriyulianto43', '$2b$12$cvHGhUKy7rAgbz3iI54Ude1LsWRMBrK/MSvTski0159EmtuHpGvkS', 'sri.yulianto43@smartwaste.com', 'pelanggan'),
(150, 155, 'sitiramadhan44', '$2b$12$h8T5g.sXApvoVL.CMHx7Su1AszEANGbT1y0HdgR64va7JSZvNbOMi', 'siti.ramadhan44@smartwaste.com', 'pelanggan'),
(151, 156, 'intananggraini45', '$2b$12$BLnBb5ZdGbar..kvdZRBGuKRpHC6dabwnvE8gUX5.zJ6e/6chqRaK', 'intan.anggraini45@smartwaste.com', 'pelanggan'),
(152, 157, 'jokopertiwi46', '$2b$12$rsgsZoVojvwuBZV2osJ.fOM2U.H1ZxZWlRmnbEqhjqmNfNFFTNMSC', 'joko.pertiwi46@smartwaste.com', 'pelanggan'),
(153, 158, 'yusufhidayat47', '$2b$12$C2Jsu1mLMTlqkOTd.62cBOy5mC7eWwnmafwzmglpanrEDwWuCIEnO', 'yusuf.hidayat47@smartwaste.com', 'pelanggan'),
(154, 159, 'tutinovita48', '$2b$12$532j5AMvwDDl4SjXRKoX5eoyJ9mct6.CoD7MTZQEWlhtYNcrK1f5a', 'tuti.novita48@smartwaste.com', 'pelanggan'),
(155, 160, 'rinaramadhan49', '$2b$12$Lo.6MWVPao5j2O5uAbfRk.FXTxmkvKcNB3LBGyp03ny34Z42iIdzC', 'rina.ramadhan49@smartwaste.com', 'pelanggan'),
(156, 161, 'sarimaheswari50', '$2b$12$EGRzCov0.bqjyG13TUnUmOUi8/B6VpZWDBCAEqD5RsMd4Cs4rZlR2', 'sari.maheswari50@smartwaste.com', 'pelanggan'),
(157, 162, 'nanafirmansyah51', '$2b$12$d9yrBEScrBcPpY3MNuFtwOupYiJ0XVYeXTIi1JX9HRB429ipXdsfC', 'nana.firmansyah51@smartwaste.com', 'pelanggan'),
(158, 163, 'ratnamaheswari52', '$2b$12$D/SAkCZjfd78H5ExEEVqeu9pzCHZO9DG3rrKLlE5QNlHjz0PGYayW', 'ratna.maheswari52@smartwaste.com', 'pelanggan'),
(159, 164, 'hendrapriyanti53', '$2b$12$e6ob7f8TlRDR9XdUyptyYe6HFvDXiAwKt9dUx07hB7NfXAGbZ41sG', 'hendra.priyanti53@smartwaste.com', 'pelanggan'),
(160, 165, 'nenioktavia54', '$2b$12$7oJPRsbejWCdxjWWKdH/tO.I14zI7U4Wm7iXEmTgo4g3CeoITyzea', 'neni.oktavia54@smartwaste.com', 'pelanggan'),
(161, 166, 'ahmadirawan55', '$2b$12$0UQxz6EiBueHtA4WyaY8.OFemCi56i4N4btTQq2SrtrEwateXU9ea', 'ahmad.irawan55@smartwaste.com', 'pelanggan'),
(162, 167, 'arifpriyanti56', '$2b$12$iuAG2bk4i1thkgX5SRMuT.R7VDmk01edX/icpKqpbaJZOc77yzgV2', 'arif.priyanti56@smartwaste.com', 'pelanggan'),
(163, 168, 'slametpurnomo57', '$2b$12$iMd4EoeO1gtIl1h29yDPf.Zt4VOpodPVwg/KxTKcwpToH9XP4ybpy', 'slamet.purnomo57@smartwaste.com', 'pelanggan'),
(164, 169, 'ariflestari58', '$2b$12$XrUb36nIg.HxSHhGWldHQedHuMa705kub7gt3nubKbuAZtE/duugy', 'arif.lestari58@smartwaste.com', 'pelanggan'),
(165, 170, 'putrimulyani59', '$2b$12$CizIxjA77vY5gXjzVCaCLugHEf4Vcamt5TsNIAU1MhWtP4e5Q417O', 'putri.mulyani59@smartwaste.com', 'pelanggan'),
(166, 171, 'fitriprasetyo60', '$2b$12$NWdKzdKjk2vw.I3yjtwkDOqtuHzSRJ/op.X/wQsr/M821rv7eEhqC', 'fitri.prasetyo60@smartwaste.com', 'pelanggan'),
(167, 172, 'hendrawibowo61', '$2b$12$Eo8IdELkpao6JAEVcjUJguOnMJnDH6l3MZn26dpXP.xOeJ7yXUan2', 'hendra.wibowo61@smartwaste.com', 'pelanggan'),
(168, 173, 'ekooktavia62', '$2b$12$AhtVhWUAyQgCm7vMFzU5OuErUXcEzaTWWYENvhcs.DYOeQmPEoWw.', 'eko.oktavia62@smartwaste.com', 'pelanggan'),
(169, 174, 'hadimaharani63', '$2b$12$BqvQ4u.bA5D35VTrMIbEduwhAMZXMpNVqdq7YCwqpOr6r8uov3zpa', 'hadi.maharani63@smartwaste.com', 'pelanggan'),
(170, 175, 'rudipriyanti64', '$2b$12$YcW.SBVVJ0qFBGNUBJcC8.n.RhG8ADrO7J.NDnOLen5PoUyCWVkBG', 'rudi.priyanti64@smartwaste.com', 'pelanggan'),
(171, 176, 'slametfebriana65', '$2b$12$DFAv/803otYfT2tzTuYknud0xTnOUPdljObFbGZ6aOhJ4ohOxyope', 'slamet.febriana65@smartwaste.com', 'pelanggan'),
(172, 177, 'fajarpuspitasari66', '$2b$12$UtDiPoZz2YgLUTwALtBb3uDXd62.EWFvzEhWzePXm/Cl2a9TUekFm', 'fajar.puspitasari66@smartwaste.com', 'pelanggan'),
(173, 178, 'ekosuryadi67', '$2b$12$KSOGoQwB4FDMbEuo.z8FdOEb23JWzlVY9UIiWPTyDZLNHn4b6ML6W', 'eko.suryadi67@smartwaste.com', 'pelanggan'),
(174, 179, 'saripurnomo68', '$2b$12$DnZRNtg6ZT0uVM7mtLb8k.9.qCREk0C3fxLiteIRFnMUL5ecqlNHW', 'sari.purnomo68@smartwaste.com', 'pelanggan'),
(175, 180, 'agusmaheswari69', '$2b$12$z4xwj8HPpoKTisghPuC8gOIuM4LfaOj4H8xiREADjyqyhPRXsedOu', 'agus.maheswari69@smartwaste.com', 'pelanggan'),
(176, 181, 'bambangsetiawan70', '$2b$12$yoNtfNmNFjHfABISfq9T0u8jriMz5CQ5.FEYx8x4tHCtv8ZqNhXi6', 'bambang.setiawan70@smartwaste.com', 'pelanggan'),
(177, 182, 'lestariramadhan71', '$2b$12$XtRhO/LGqRxK/H.E4HWTfepruoT8to8aFZHnzuYdVK8X2nfSrkDI.', 'lestari.ramadhan71@smartwaste.com', 'pelanggan'),
(178, 183, 'sriramadhan72', '$2b$12$LwM1SdLyNl18v8qcK58GaO.fObqNmk53a9TZdWjE0x66DEkdMaR6e', 'sri.ramadhan72@smartwaste.com', 'pelanggan'),
(179, 184, 'yusufnugroho73', '$2b$12$qLJegUdsiP7PfbyGHXHgLeMOy15gzson86kHtanzc.r214ZWgw3nC', 'yusuf.nugroho73@smartwaste.com', 'pelanggan'),
(180, 185, 'arifwardani74', '$2b$12$FJBAtoS1NAZleC1Cf0.Zu.uWlPbS5JGSwE7wPWdTg1m6fYHhAAnoW', 'arif.wardani74@smartwaste.com', 'pelanggan'),
(181, 186, 'laraswibowo75', '$2b$12$xbB2sH/RqQOvdKX8tdXKseazQDbZDm6UilSLJjba8XfEhSXDkFJWm', 'laras.wibowo75@smartwaste.com', 'pelanggan'),
(182, 187, 'aguspurnomo76', '$2b$12$y7iS.SC.D/1GIY.ewgG2ZuWtLQ7wZhZlPml8CNRacb/yzG2ap7AiW', 'agus.purnomo76@smartwaste.com', 'pelanggan'),
(183, 188, 'srikurniawan77', '$2b$12$qaggLXF9t7HOJAjSLnFiHO4j3QBO96V4pcEJWjgaDGaJNm71OLweS', 'sri.kurniawan77@smartwaste.com', 'pelanggan'),
(184, 189, 'bambangwulandari78', '$2b$12$OIThNBtR52K3nInkG5ni1eF683L5wWvpZvzu5pAS5YtbESns0GDHC', 'bambang.wulandari78@smartwaste.com', 'pelanggan'),
(185, 190, 'sitipertiwi79', '$2b$12$gp7oULXUW2lPML91eAyw2u1kcZs8BaW.4ZtolggWFud7fCTolrM4a', 'siti.pertiwi79@smartwaste.com', 'pelanggan'),
(186, 191, 'dewiprasetyo80', '$2b$12$KoIdt5bYAvnAU90eQ7sIwOkUcnNn6ZGB2fP2yuImtGVX4blE9MUz2', 'dewi.prasetyo80@smartwaste.com', 'pelanggan'),
(187, 192, 'yantisuryadi81', '$2b$12$rckDnnYg716DWDSuGEik3eR4IgDvkNSebm.VRcDnLdMwljQ/CeYIi', 'yanti.suryadi81@smartwaste.com', 'pelanggan'),
(188, 193, 'intansyahputra82', '$2b$12$Tzm4N/iDWQJBM/dbkaZHputfn96jdQSZ2Lp7KwU1iix9pNuKlsy9W', 'intan.syahputra82@smartwaste.com', 'pelanggan'),
(189, 194, 'jokofebriana83', '$2b$12$PGP7hRms4Fg6mV/6wr8zreXENWFoM16Wdi8WDDQgiuy9wQRTiPdmS', 'joko.febriana83@smartwaste.com', 'pelanggan'),
(190, 195, 'fajarwulandari84', '$2b$12$dI7zAGxeu8U/Y1kzcS.QaetFTVbEpTMpnPrSebFs/TyqZ6gLegMke', 'fajar.wulandari84@smartwaste.com', 'pelanggan'),
(191, 196, 'fajarpratama85', '$2b$12$FpwleLi9Oy1daQs/fxNE7eA.s9YCXOMoiPTyIQCzC8uVjOydVCPmq', 'fajar.pratama85@smartwaste.com', 'pelanggan'),
(192, 197, 'aniwardani86', '$2b$12$V08Dkzc5Kfny5Z3oO1ljF.Sw/nHukWCV7rPSH8ry6DCjp3MjgLOey', 'ani.wardani86@smartwaste.com', 'pelanggan'),
(193, 198, 'indahlestari87', '$2b$12$kEc62wxtLMPhKLsixJt.NOer8/ByneWbOt6VJd0bACAN3GqVJ46Je', 'indah.lestari87@smartwaste.com', 'pelanggan'),
(194, 199, 'dewifirmansyah88', '$2b$12$5cRwDMRlzJRXk/eCLpGJ3.5Vma2s7xkD5eFSaQX4juUQm/KPQ9A.2', 'dewi.firmansyah88@smartwaste.com', 'pelanggan'),
(195, 200, 'nursyahputra89', '$2b$12$X7GJhdTLyGj8M7clKaChneytu7rRrejqb1hNMqx/MpuN6HUPLLJ0u', 'nur.syahputra89@smartwaste.com', 'pelanggan'),
(196, 201, 'dewiwardani90', '$2b$12$.0eN1kfS5377fNeaLrnaZuTckKjspamwJPmPJdy7kMpa8HBIzGBQ2', 'dewi.wardani90@smartwaste.com', 'pelanggan'),
(197, 202, 'yusufoktavia91', '$2b$12$VdmvSTHdIlPQI960ioyW/Od6UseD0rOAkEqz9m5QiFjNxfZjtaKce', 'yusuf.oktavia91@smartwaste.com', 'pelanggan'),
(198, 203, 'rinasyahputra92', '$2b$12$t4uonsmfTXWkXDkzXutG5u/.govIYRf3MxzffVWIqaymQSmYnNvUa', 'rina.syahputra92@smartwaste.com', 'pelanggan'),
(199, 204, 'wulansuryadi93', '$2b$12$yUi3jBicifkvtQ5oL9OLrunIrdgj/Ntqt39mCyoUSPsVOxIDi2KBK', 'wulan.suryadi93@smartwaste.com', 'pelanggan'),
(200, 205, 'srifirmansyah94', '$2b$12$kxgC3MV3KuRVYAf9.U74lO0jvAv8l/uqz8LQrPNV.BRxREwFuxYF.', 'sri.firmansyah94@smartwaste.com', 'pelanggan'),
(201, 206, 'nurmulyono95', '$2b$12$ZY/KU9XMuLEdkinMEe.XfeE1jCAoglNjwZQAyL9Z5LlFAdzafi/yW', 'nur.mulyono95@smartwaste.com', 'pelanggan'),
(202, 207, 'suryapertiwi96', '$2b$12$z96ezhKprIwuNmNzRbEj7eUPdE/7p7xIXlU41M6ljxZV/v71yheY6', 'surya.pertiwi96@smartwaste.com', 'pelanggan'),
(203, 208, 'suryapratama97', '$2b$12$fkoijpIisMh3rXQHkwXW2eigmm5Thyqjukd9H4khGacHW4YiBLm3u', 'surya.pratama97@smartwaste.com', 'pelanggan'),
(204, 209, 'aniprasetyo98', '$2b$12$oWhJaksoB9wv7q8R8jO0t.KHG9uEuZnk3RG26hfmg8afKAMvt8UbS', 'ani.prasetyo98@smartwaste.com', 'pelanggan'),
(205, 210, 'diansusilowati99', '$2b$12$RxFoqx5uLGtoLH7qLte9L.CLpEzOqpHGDFWSJJNpWWvt6J4cbt24e', 'dian.susilowati99@smartwaste.com', 'pelanggan'),
(206, 211, 'jokowi', '$2b$12$BQbv48L3TEjR8IFtcVuW/OSZjhcFAxeNJmhLwLSWSxeCes6e.c4gm', 'jokowi@gmail.com', 'pelanggan');

-- --------------------------------------------------------

--
-- Struktur dari tabel `user_region`
--

CREATE TABLE `user_region` (
  `id` int NOT NULL,
  `id_pelanggan` bigint NOT NULL,
  `alamat_asli` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `kelurahan` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `kecamatan` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `kota` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `updated_at` datetime DEFAULT (now())
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Indexes for dumped tables
--

--
-- Indeks untuk tabel `clustering_log`
--
ALTER TABLE `clustering_log`
  ADD PRIMARY KEY (`id`),
  ADD KEY `ix_clustering_log_id` (`id`);

--
-- Indeks untuk tabel `cluster_centroid`
--
ALTER TABLE `cluster_centroid`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `cluster_label` (`cluster_label`),
  ADD KEY `ix_cluster_centroid_id` (`id`);

--
-- Indeks untuk tabel `cluster_result`
--
ALTER TABLE `cluster_result`
  ADD PRIMARY KEY (`id`),
  ADD KEY `id_pelanggan` (`id_pelanggan`),
  ADD KEY `ix_cluster_result_id` (`id`);

--
-- Indeks untuk tabel `devices`
--
ALTER TABLE `devices`
  ADD PRIMARY KEY (`id`),
  ADD KEY `ix_devices_id` (`id`);

--
-- Indeks untuk tabel `harga_minyak`
--
ALTER TABLE `harga_minyak`
  ADD PRIMARY KEY (`id_harga_minyak`),
  ADD KEY `ix_harga_minyak_id_harga_minyak` (`id_harga_minyak`);

--
-- Indeks untuk tabel `pelanggan`
--
ALTER TABLE `pelanggan`
  ADD PRIMARY KEY (`id_pelanggan`),
  ADD KEY `ix_pelanggan_id_pelanggan` (`id_pelanggan`);

--
-- Indeks untuk tabel `region_clustering_log`
--
ALTER TABLE `region_clustering_log`
  ADD PRIMARY KEY (`id`),
  ADD KEY `ix_region_clustering_log_id` (`id`);

--
-- Indeks untuk tabel `region_cluster_result`
--
ALTER TABLE `region_cluster_result`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `kecamatan` (`kecamatan`),
  ADD KEY `ix_region_cluster_result_id` (`id`);

--
-- Indeks untuk tabel `simpanana_minyak_pelanggan`
--
ALTER TABLE `simpanana_minyak_pelanggan`
  ADD PRIMARY KEY (`id_simpanan_minyak_pelanggan`),
  ADD UNIQUE KEY `ix_simpanana_minyak_pelanggan_id_pelanggan` (`id_pelanggan`),
  ADD KEY `ix_simpanana_minyak_pelanggan_id_simpanan_minyak_pelanggan` (`id_simpanan_minyak_pelanggan`);

--
-- Indeks untuk tabel `sotran_minyak`
--
ALTER TABLE `sotran_minyak`
  ADD PRIMARY KEY (`id_storan_minyak`),
  ADD KEY `ix_sotran_minyak_id_pelanggan` (`id_pelanggan`),
  ADD KEY `ix_sotran_minyak_id_storan_minyak` (`id_storan_minyak`);

--
-- Indeks untuk tabel `tarik_dana`
--
ALTER TABLE `tarik_dana`
  ADD PRIMARY KEY (`id_tarik_dana`),
  ADD KEY `ix_tarik_dana_id_pelanggan` (`id_pelanggan`),
  ADD KEY `ix_tarik_dana_id_tarik_dana` (`id_tarik_dana`);

--
-- Indeks untuk tabel `usaha`
--
ALTER TABLE `usaha`
  ADD PRIMARY KEY (`id_usaha`),
  ADD KEY `ix_usaha_id_pelanggan` (`id_pelanggan`),
  ADD KEY `ix_usaha_id_usaha` (`id_usaha`);

--
-- Indeks untuk tabel `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`id_user`),
  ADD UNIQUE KEY `ix_user_username` (`username`),
  ADD UNIQUE KEY `ix_user_email` (`email`),
  ADD KEY `ix_user_id_user` (`id_user`),
  ADD KEY `ix_user_id_pelanggan` (`id_pelanggan`);

--
-- Indeks untuk tabel `user_region`
--
ALTER TABLE `user_region`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `id_pelanggan` (`id_pelanggan`),
  ADD KEY `ix_user_region_id` (`id`);

--
-- AUTO_INCREMENT untuk tabel yang dibuang
--

--
-- AUTO_INCREMENT untuk tabel `clustering_log`
--
ALTER TABLE `clustering_log`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT untuk tabel `cluster_centroid`
--
ALTER TABLE `cluster_centroid`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT untuk tabel `cluster_result`
--
ALTER TABLE `cluster_result`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=401;

--
-- AUTO_INCREMENT untuk tabel `devices`
--
ALTER TABLE `devices`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `harga_minyak`
--
ALTER TABLE `harga_minyak`
  MODIFY `id_harga_minyak` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `pelanggan`
--
ALTER TABLE `pelanggan`
  MODIFY `id_pelanggan` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=212;

--
-- AUTO_INCREMENT untuk tabel `region_clustering_log`
--
ALTER TABLE `region_clustering_log`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT untuk tabel `region_cluster_result`
--
ALTER TABLE `region_cluster_result`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=40;

--
-- AUTO_INCREMENT untuk tabel `simpanana_minyak_pelanggan`
--
ALTER TABLE `simpanana_minyak_pelanggan`
  MODIFY `id_simpanan_minyak_pelanggan` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=205;

--
-- AUTO_INCREMENT untuk tabel `sotran_minyak`
--
ALTER TABLE `sotran_minyak`
  MODIFY `id_storan_minyak` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1664;

--
-- AUTO_INCREMENT untuk tabel `tarik_dana`
--
ALTER TABLE `tarik_dana`
  MODIFY `id_tarik_dana` bigint NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `usaha`
--
ALTER TABLE `usaha`
  MODIFY `id_usaha` bigint NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `user`
--
ALTER TABLE `user`
  MODIFY `id_user` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=207;

--
-- AUTO_INCREMENT untuk tabel `user_region`
--
ALTER TABLE `user_region`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=409;

--
-- Ketidakleluasaan untuk tabel pelimpahan (Dumped Tables)
--

--
-- Ketidakleluasaan untuk tabel `cluster_result`
--
ALTER TABLE `cluster_result`
  ADD CONSTRAINT `cluster_result_ibfk_1` FOREIGN KEY (`id_pelanggan`) REFERENCES `pelanggan` (`id_pelanggan`);

--
-- Ketidakleluasaan untuk tabel `simpanana_minyak_pelanggan`
--
ALTER TABLE `simpanana_minyak_pelanggan`
  ADD CONSTRAINT `simpanana_minyak_pelanggan_ibfk_1` FOREIGN KEY (`id_pelanggan`) REFERENCES `pelanggan` (`id_pelanggan`);

--
-- Ketidakleluasaan untuk tabel `sotran_minyak`
--
ALTER TABLE `sotran_minyak`
  ADD CONSTRAINT `sotran_minyak_ibfk_1` FOREIGN KEY (`id_pelanggan`) REFERENCES `pelanggan` (`id_pelanggan`);

--
-- Ketidakleluasaan untuk tabel `tarik_dana`
--
ALTER TABLE `tarik_dana`
  ADD CONSTRAINT `tarik_dana_ibfk_1` FOREIGN KEY (`id_pelanggan`) REFERENCES `pelanggan` (`id_pelanggan`);

--
-- Ketidakleluasaan untuk tabel `usaha`
--
ALTER TABLE `usaha`
  ADD CONSTRAINT `usaha_ibfk_1` FOREIGN KEY (`id_pelanggan`) REFERENCES `pelanggan` (`id_pelanggan`);

--
-- Ketidakleluasaan untuk tabel `user`
--
ALTER TABLE `user`
  ADD CONSTRAINT `user_ibfk_1` FOREIGN KEY (`id_pelanggan`) REFERENCES `pelanggan` (`id_pelanggan`);

--
-- Ketidakleluasaan untuk tabel `user_region`
--
ALTER TABLE `user_region`
  ADD CONSTRAINT `user_region_ibfk_1` FOREIGN KEY (`id_pelanggan`) REFERENCES `pelanggan` (`id_pelanggan`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

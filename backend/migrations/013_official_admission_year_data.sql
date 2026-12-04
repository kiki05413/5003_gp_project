-- Official annual school-net reference data.
-- Sources: Hong Kong Education Bureau / DATA.GOV.HK.

ALTER TABLE school_nets
    DROP CONSTRAINT IF EXISTS school_nets_education_stage_check;

ALTER TABLE school_nets
    ADD CONSTRAINT school_nets_education_stage_check
    CHECK (education_stage IN ('PRIMARY', 'SECONDARY'));

ALTER TABLE school_nets
    ADD COLUMN IF NOT EXISTS name_en VARCHAR(150);

ALTER TABLE education_institutions
    ADD COLUMN IF NOT EXISTS name_en VARCHAR(150);

ALTER TABLE education_institutions
    ADD COLUMN IF NOT EXISTS source_name TEXT;

ALTER TABLE education_institutions
    ADD COLUMN IF NOT EXISTS source_url TEXT;

ALTER TABLE education_institutions
    ADD COLUMN IF NOT EXISTS academic_year INTEGER;

UPDATE education_institutions
SET source_name = COALESCE(source_name, '系统模拟数据'),
    source_url = COALESCE(source_url, 'ADMIN_GENERATED')
WHERE source_name IS NULL;

-- Current POA school-net boundaries. The DATA.GOV.HK resource is refreshed yearly;
-- this snapshot is labelled 2027 because it is the current POA cycle.
WITH poa(net_code, area, page_url) AS (
    VALUES
        ('95', '西貢、糧船灣、將軍澳、井欄樹、清水灣', 'http://www.edb.gov.hk/poa/tc-canet-95'),
        ('66', '青衣', 'http://www.edb.gov.hk/poa/tc-canet-66'),
        ('89', '馬鞍山、十四鄉', 'http://www.edb.gov.hk/poa/tc-canet-89'),
        ('96', '南丫島、蒲台島', 'http://www.edb.gov.hk/poa/tc-canet-96'),
        ('16', '筲箕灣、西灣河、石澳、大浪灣、杏花邨、柴灣、小西灣', 'http://www.edb.gov.hk/poa/tc-canet-16'),
        ('84', '大埔、大美督、九龍坑、林村、樟樹灘', 'http://www.edb.gov.hk/poa/tc-canet-84'),
        ('12', '灣仔、銅鑼灣、掃桿埔、跑馬地、大坑、渣甸山', 'http://www.edb.gov.hk/poa/tc-canet-12'),
        ('64', '和宜合、上葵涌、中葵涌、石蔭、石籬、安蔭、梨木樹', 'http://www.edb.gov.hk/poa/tc-canet-64'),
        ('14', '北角、鰂魚涌、鯉景灣', 'http://www.edb.gov.hk/poa/tc-canet-14'),
        ('88', '大圍', 'http://www.edb.gov.hk/poa/tc-canet-88'),
        ('48', '秀茂坪、牛頭角上邨、樂華邨、裕民坊、和樂邨、翠屏邨、藍田、麗港城、茶果嶺、油塘、鯉魚門、匯景花園、馬游塘、安達邨', 'http://www.edb.gov.hk/poa/tc-canet-48'),
        ('45', '富山邨、采頤花園、彩虹邨、彩雲邨、彩輝邨、彩峰苑、瓊山苑、鑽石山、龍蟠苑、鳳德邨、鳳凰新村、慈雲山、帝峯豪苑、悅庭軒、嘉峰臺、曉暉花園', 'http://www.edb.gov.hk/poa/tc-canet-45'),
        ('11', '中環、山頂、上環、西營盤、石塘咀、堅尼地城', 'http://www.edb.gov.hk/poa/tc-canet-11'),
        ('98', '大嶼山（大嶼山東北除外）、東涌', 'http://www.edb.gov.hk/poa/tc-canet-98'),
        ('97', '長洲、索罟群島', 'http://www.edb.gov.hk/poa/tc-canet-97'),
        ('35', '紅磡、大環山、黃埔新邨、黃埔花園、家維邨、海逸豪園、半島豪庭、海名軒、都會軒', 'http://www.edb.gov.hk/poa/tc-canet-35'),
        ('72', '天水圍、屏山、廈村、輞井、流浮山、洪水橋、稔灣', 'http://www.edb.gov.hk/poa/tc-canet-72'),
        ('83', '沙頭角', 'http://www.edb.gov.hk/poa/tc-canet-83'),
        ('32', '旺角、大角咀', 'http://www.edb.gov.hk/poa/tc-canet-32'),
        ('41', '九龍塘、筆架山道、廣播道、九龍城、美東邨', 'http://www.edb.gov.hk/poa/tc-canet-41'),
        ('31', '尖沙咀、佐敦道、油麻地、京士柏', 'http://www.edb.gov.hk/poa/tc-canet-31'),
        ('99', '坪洲、大白灣、稔樹灣、愉景灣', 'http://www.edb.gov.hk/poa/tc-canet-99'),
        ('40', '荔枝角、長沙灣、深水埗、石硤尾、又一村', 'http://www.edb.gov.hk/poa/tc-canet-40'),
        ('34', '土瓜灣、樂民新村、馬頭角、曉暉華庭、海悅豪庭、欣榮花園、傲雲峰、愛民邨、何文田邨、俊民苑、御龍居、欣圖軒、冠熹苑、何文田、馬頭圍邨、真善美村、加多利山、窩打老道山、帝庭豪園、賀龍居、翔龍灣、啟晴邨、德朗邨', 'http://www.edb.gov.hk/poa/tc-canet-34'),
        ('80', '上水', 'http://www.edb.gov.hk/poa/tc-canet-80'),
        ('74', '元朗東、元朗市中心（東部）、元朗舊墟、坳頭、山貝、十八鄉、南坑、錦田、八鄉、石崗、南生圍、大生圍、逢吉鄉、沙埔、攸潭美、錦綉花園、加州花園、米埔、新田、落馬洲', 'http://www.edb.gov.hk/poa/tc-canet-74'),
        ('73', '元朗西、吳屋、橫洲、鳳池村、禮修村、馬田村、龍田村、山下村、朗屏、紅棗田村、白沙村、大棠村、楊家村、木橋頭村、黃泥墩、水邊圍、振興新村', 'http://www.edb.gov.hk/poa/tc-canet-73'),
        ('70', '屯門西、屯門碼頭一帶、蝴蝶邨、湖景邨、白角、龍鼓灘、鍾屋村、藍地、麒麟圍、兆康苑、大興邨、石排頭、山景邨、舊墟、良景邨、田景邨、建生邨、綠怡居', 'http://www.edb.gov.hk/poa/tc-canet-70'),
        ('43', '東頭、黃大仙、新蒲崗、竹園、橫頭磡、樂富、富強苑、天馬苑、景泰苑', 'http://www.edb.gov.hk/poa/tc-canet-43'),
        ('18', '薄扶林、碧瑤灣、香港仔、田灣、石排灣、鴨脷洲、黃竹坑、壽臣山、深水灣、淺水灣、赤柱、舂坎角', 'http://www.edb.gov.hk/poa/tc-canet-18'),
        ('91', '沙田市中心、火炭、馬料水、圓洲角、沙田第一城、小瀝源、石門', 'http://www.edb.gov.hk/poa/tc-canet-91'),
        ('46', '啟業邨、坪石邨、麗晶花園、九龍灣、牛頭角下邨、淘大花園、佐敦谷、彩霞邨、順緻苑、順利邨、順安邨、順天邨、彩盈邨、彩德邨、彩福邨', 'http://www.edb.gov.hk/poa/tc-canet-46'),
        ('62', '青龍頭、深井、柴灣角、馬灣、大嶼山東北、汀九、油柑頭、麗城花園、石圍角、象山、綠楊新邨、海濱花園', 'http://www.edb.gov.hk/poa/tc-canet-62'),
        ('65', '麗瑤、荔景、祖堯、華員邨、九華徑、華景山莊、荔灣花園、鐘山臺、浩景臺、華荔邨、大窩口、葵盛、葵芳、葵興、下葵涌', 'http://www.edb.gov.hk/poa/tc-canet-65'),
        ('81', '粉嶺、馬尾下、打鼓嶺', 'http://www.edb.gov.hk/poa/tc-canet-81'),
        ('71', '屯門東、虎地、井頭村、新墟、友愛邨、安定邨、屯門市廣場、三聖邨、掃管笏、大欖涌、景峰花園、黃金海岸、富泰邨', 'http://www.edb.gov.hk/poa/tc-canet-71')
)
INSERT INTO school_nets (net_code, education_stage, name_zh, name_en, source_name, source_url)
SELECT net_code, 'PRIMARY', '小一校網 ' || net_code, 'Primary One Admission School Net ' || net_code,
       '教育局／DATA.GOV.HK 小一校網範圍 CSV', 'https://www.edb.gov.hk/attachment/datagovhk/POA_SchoolNet_TC.csv'
FROM poa
ON CONFLICT (net_code) DO UPDATE SET
    education_stage = EXCLUDED.education_stage,
    name_zh = EXCLUDED.name_zh,
    name_en = EXCLUDED.name_en,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url;

WITH poa(net_code, area) AS (
    VALUES
        ('95', '西貢、糧船灣、將軍澳、井欄樹、清水灣'), ('66', '青衣'), ('89', '馬鞍山、十四鄉'), ('96', '南丫島、蒲台島'),
        ('16', '筲箕灣、西灣河、石澳、大浪灣、杏花邨、柴灣、小西灣'), ('84', '大埔、大美督、九龍坑、林村、樟樹灘'),
        ('12', '灣仔、銅鑼灣、掃桿埔、跑馬地、大坑、渣甸山'), ('64', '和宜合、上葵涌、中葵涌、石蔭、石籬、安蔭、梨木樹'),
        ('14', '北角、鰂魚涌、鯉景灣'), ('88', '大圍'), ('48', '秀茂坪、牛頭角上邨、樂華邨、裕民坊、和樂邨、翠屏邨、藍田、麗港城、茶果嶺、油塘、鯉魚門、匯景花園、馬游塘、安達邨'),
        ('45', '富山邨、采頤花園、彩虹邨、彩雲邨、彩輝邨、彩峰苑、瓊山苑、鑽石山、龍蟠苑、鳳德邨、鳳凰新村、慈雲山、帝峯豪苑、悅庭軒、嘉峰臺、曉暉花園'),
        ('11', '中環、山頂、上環、西營盤、石塘咀、堅尼地城'), ('98', '大嶼山（大嶼山東北除外）、東涌'), ('97', '長洲、索罟群島'),
        ('35', '紅磡、大環山、黃埔新邨、黃埔花園、家維邨、海逸豪園、半島豪庭、海名軒、都會軒'), ('72', '天水圍、屏山、廈村、輞井、流浮山、洪水橋、稔灣'),
        ('83', '沙頭角'), ('32', '旺角、大角咀'), ('41', '九龍塘、筆架山道、廣播道、九龍城、美東邨'), ('31', '尖沙咀、佐敦道、油麻地、京士柏'),
        ('99', '坪洲、大白灣、稔樹灣、愉景灣'), ('40', '荔枝角、長沙灣、深水埗、石硤尾、又一村'), ('34', '土瓜灣、樂民新村、馬頭角、曉暉華庭、海悅豪庭、欣榮花園、傲雲峰、愛民邨、何文田邨、俊民苑、御龍居、欣圖軒、冠熹苑、何文田、馬頭圍邨、真善美村、加多利山、窩打老道山、帝庭豪園、賀龍居、翔龍灣、啟晴邨、德朗邨'),
        ('80', '上水'), ('74', '元朗東、元朗市中心（東部）、元朗舊墟、坳頭、山貝、十八鄉、南坑、錦田、八鄉、石崗、南生圍、大生圍、逢吉鄉、沙埔、攸潭美、錦綉花園、加州花園、米埔、新田、落馬洲'),
        ('73', '元朗西、吳屋、橫洲、鳳池村、禮修村、馬田村、龍田村、山下村、朗屏、紅棗田村、白沙村、大棠村、楊家村、木橋頭村、黃泥墩、水邊圍、振興新村'),
        ('70', '屯門西、屯門碼頭一帶、蝴蝶邨、湖景邨、白角、龍鼓灘、鍾屋村、藍地、麒麟圍、兆康苑、大興邨、石排頭、山景邨、舊墟、良景邨、田景邨、建生邨、綠怡居'),
        ('43', '東頭、黃大仙、新蒲崗、竹園、橫頭磡、樂富、富強苑、天馬苑、景泰苑'), ('18', '薄扶林、碧瑤灣、香港仔、田灣、石排灣、鴨脷洲、黃竹坑、壽臣山、深水灣、淺水灣、赤柱、舂坎角'),
        ('91', '沙田市中心、火炭、馬料水、圓洲角、沙田第一城、小瀝源、石門'), ('46', '啟業邨、坪石邨、麗晶花園、九龍灣、牛頭角下邨、淘大花園、佐敦谷、彩霞邨、順緻苑、順利邨、順安邨、順天邨、彩盈邨、彩德邨、彩福邨'),
        ('62', '青龍頭、深井、柴灣角、馬灣、大嶼山東北、汀九、油柑頭、麗城花園、石圍角、象山、綠楊新邨、海濱花園'), ('65', '麗瑤、荔景、祖堯、華員邨、九華徑、華景山莊、荔灣花園、鐘山臺、浩景臺、華荔邨、大窩口、葵盛、葵芳、葵興、下葵涌'),
        ('81', '粉嶺、馬尾下、打鼓嶺'), ('71', '屯門東、虎地、井頭村、新墟、友愛邨、安定邨、屯門市廣場、三聖邨、掃管笏、大欖涌、景峰花園、黃金海岸、富泰邨')
)
INSERT INTO school_net_versions (school_net_id, admission_year, coverage_summary, source_name, source_url, published_at)
SELECT sn.id, 2027, poa.area, '教育局／DATA.GOV.HK 小一校網範圍 CSV',
       'https://www.edb.gov.hk/attachment/datagovhk/POA_SchoolNet_TC.csv', DATE '2026-07-30'
FROM poa JOIN school_nets sn ON sn.net_code = poa.net_code
ON CONFLICT (school_net_id, admission_year) DO UPDATE SET
    coverage_summary = EXCLUDED.coverage_summary,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url,
    published_at = EXCLUDED.published_at;

-- Keep existing demo estates discoverable when the UI switches to the current
-- annual catalogue. This copies only the simulated estate-to-net relation;
-- it does not claim that an official boundary was verified for an estate.
INSERT INTO estate_school_net_mappings (
    estate_id, school_net_version_id, mapping_status, scope_note,
    verification_reason, created_by_user_id
)
SELECT old_mapping.estate_id, current_version.id, old_mapping.mapping_status,
       old_mapping.scope_note, old_mapping.verification_reason,
       old_mapping.created_by_user_id
FROM estate_school_net_mappings old_mapping
JOIN school_net_versions old_version
  ON old_version.id = old_mapping.school_net_version_id
JOIN school_nets old_net ON old_net.id = old_version.school_net_id
JOIN school_net_versions current_version
  ON current_version.school_net_id = old_net.id
 AND current_version.admission_year = 2027
WHERE old_version.admission_year = 2026
  AND old_net.education_stage = 'PRIMARY'
ON CONFLICT (estate_id, school_net_version_id) DO NOTHING;

WITH secondary(net_code, district_code, school_count, serving_count) AS (
    VALUES
        ('HK1', 'CW', 9, 46), ('HK2', 'WCH', 13, 50), ('HK3', 'HKE', 26, 47), ('HK4', 'SOU', 12, 32),
        ('KL1', 'YTM', 15, 51), ('KL2', 'SSP', 19, 84), ('KL3', 'KC', 31, 83), ('KL4', 'WTS', 21, 49), ('KL5', 'KT', 28, 49),
        ('NT1', 'KwT', 31, 44), ('NT2', 'TW', 13, 32), ('NT3', 'TM', 37, 42), ('NT4', 'YL', 36, 40), ('NT5', 'N', 20, 79),
        ('NT6', 'TP', 19, 30), ('NT7', 'ST', 37, 62), ('NT8', 'SK', 19, 32), ('NT9', 'I', 6, 85)
)
INSERT INTO school_nets (net_code, education_stage, name_zh, name_en, source_name, source_url)
SELECT net_code, 'SECONDARY', '中一校網 ' || net_code, 'Secondary School Places Allocation Net ' || net_code,
       '教育局／DATA.GOV.HK 中一派位校網服務資料', 'https://www.edb.gov.hk/attachment/datagovhk/SSPA_SchServingNet_sc.csv'
FROM secondary
ON CONFLICT (net_code) DO UPDATE SET
    education_stage = EXCLUDED.education_stage,
    name_zh = EXCLUDED.name_zh,
    name_en = EXCLUDED.name_en,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url;

WITH secondary(net_code, district_code, school_count, serving_count) AS (
    VALUES
        ('HK1', 'CW', 9, 46), ('HK2', 'WCH', 13, 50), ('HK3', 'HKE', 26, 47), ('HK4', 'SOU', 12, 32),
        ('KL1', 'YTM', 15, 51), ('KL2', 'SSP', 19, 84), ('KL3', 'KC', 31, 83), ('KL4', 'WTS', 21, 49), ('KL5', 'KT', 28, 49),
        ('NT1', 'KwT', 31, 44), ('NT2', 'TW', 13, 32), ('NT3', 'TM', 37, 42), ('NT4', 'YL', 36, 40), ('NT5', 'N', 20, 79),
        ('NT6', 'TP', 19, 30), ('NT7', 'ST', 37, 62), ('NT8', 'SK', 19, 32), ('NT9', 'I', 6, 85)
)
INSERT INTO school_net_versions (school_net_id, admission_year, coverage_summary, source_name, source_url, published_at)
SELECT sn.id, 2027,
       '主辦地區代碼 ' || secondary.district_code || '；資料內學校 ' || secondary.school_count || ' 所；可服務校網 ' || secondary.serving_count || ' 所（詳見官方 CSV）',
       '教育局／DATA.GOV.HK 中一派位校網服務資料', 'https://www.edb.gov.hk/attachment/datagovhk/SSPA_SchServingNet_sc.csv', DATE '2026-08-11'
FROM secondary JOIN school_nets sn ON sn.net_code = secondary.net_code
ON CONFLICT (school_net_id, admission_year) DO UPDATE SET
    coverage_summary = EXCLUDED.coverage_summary,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url,
    published_at = EXCLUDED.published_at;

-- Hong Kong has no single tertiary geographic school-net system. Keep tertiary
-- institutions as sourced reference entities instead of inventing a net.
INSERT INTO education_institutions (name_zh, name_en, education_stage, is_simulated, source_name, source_url, academic_year)
VALUES
    ('香港大學', 'The University of Hong Kong', 'TERTIARY', false, '大學教育資助委員會資助院校名單', 'https://www.ugc.edu.hk/chs/ugc/faq/q105.html', 2027),
    ('香港中文大學', 'The Chinese University of Hong Kong', 'TERTIARY', false, '大學教育資助委員會資助院校名單', 'https://www.ugc.edu.hk/chs/ugc/faq/q105.html', 2027),
    ('香港科技大學', 'The Hong Kong University of Science and Technology', 'TERTIARY', false, '大學教育資助委員會資助院校名單', 'https://www.ugc.edu.hk/chs/ugc/faq/q105.html', 2027),
    ('香港理工大學', 'The Hong Kong Polytechnic University', 'TERTIARY', false, '大學教育資助委員會資助院校名單', 'https://www.ugc.edu.hk/chs/ugc/faq/q105.html', 2027),
    ('香港城市大學', 'City University of Hong Kong', 'TERTIARY', false, '大學教育資助委員會資助院校名單', 'https://www.ugc.edu.hk/chs/ugc/faq/q105.html', 2027),
    ('香港浸會大學', 'Hong Kong Baptist University', 'TERTIARY', false, '大學教育資助委員會資助院校名單', 'https://www.ugc.edu.hk/chs/ugc/faq/q105.html', 2027),
    ('嶺南大學', 'Lingnan University', 'TERTIARY', false, '大學教育資助委員會資助院校名單', 'https://www.ugc.edu.hk/chs/ugc/faq/q105.html', 2027),
    ('香港教育大學', 'The Education University of Hong Kong', 'TERTIARY', false, '大學教育資助委員會資助院校名單', 'https://www.ugc.edu.hk/chs/ugc/faq/q105.html', 2027)
ON CONFLICT (name_zh) DO UPDATE SET
    name_en = EXCLUDED.name_en,
    education_stage = EXCLUDED.education_stage,
    is_simulated = EXCLUDED.is_simulated,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url,
    academic_year = EXCLUDED.academic_year;

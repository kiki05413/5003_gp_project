INSERT INTO regions (code, name_zh, name_en, sort_order, source_name, source_url)
VALUES
    ('HKI', '香港岛', 'Hong Kong Island', 10, '香港特别行政区政府统计处地区概览', 'https://www.censtatd.gov.hk/'),
    ('KLN', '九龙', 'Kowloon', 20, '香港特别行政区政府统计处地区概览', 'https://www.censtatd.gov.hk/'),
    ('NT', '新界', 'New Territories', 30, '香港特别行政区政府统计处地区概览', 'https://www.censtatd.gov.hk/')
ON CONFLICT (code) DO UPDATE SET
    name_zh = EXCLUDED.name_zh,
    name_en = EXCLUDED.name_en,
    sort_order = EXCLUDED.sort_order,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url;

INSERT INTO districts (region_id, code, name_zh, name_en, sort_order, source_name, source_url)
SELECT id, 'HK-WCH', '湾仔区', 'Wan Chai', 10, '香港特别行政区政府统计处地区概览', 'https://www.censtatd.gov.hk/'
FROM regions WHERE code = 'HKI'
ON CONFLICT (code) DO UPDATE SET region_id = EXCLUDED.region_id, name_zh = EXCLUDED.name_zh, name_en = EXCLUDED.name_en;

INSERT INTO districts (region_id, code, name_zh, name_en, sort_order, source_name, source_url)
SELECT id, 'KL-KCW', '九龙城区', 'Kowloon City', 10, '香港特别行政区政府统计处地区概览', 'https://www.censtatd.gov.hk/'
FROM regions WHERE code = 'KLN'
ON CONFLICT (code) DO UPDATE SET region_id = EXCLUDED.region_id, name_zh = EXCLUDED.name_zh, name_en = EXCLUDED.name_en;

INSERT INTO districts (region_id, code, name_zh, name_en, sort_order, source_name, source_url)
SELECT id, 'NT-ST', '沙田区', 'Sha Tin', 10, '香港特别行政区政府统计处地区概览', 'https://www.censtatd.gov.hk/'
FROM regions WHERE code = 'NT'
ON CONFLICT (code) DO UPDATE SET region_id = EXCLUDED.region_id, name_zh = EXCLUDED.name_zh, name_en = EXCLUDED.name_en;

INSERT INTO school_nets (net_code, name_zh, source_name, source_url)
VALUES
    ('12', '小一校网 12', '教育局小一入学统筹办法校网资料', 'https://www.edb.gov.hk/'),
    ('34', '小一校网 34', '教育局小一入学统筹办法校网资料', 'https://www.edb.gov.hk/'),
    ('91', '小一校网 91', '教育局小一入学统筹办法校网资料', 'https://www.edb.gov.hk/')
ON CONFLICT (net_code) DO UPDATE SET name_zh = EXCLUDED.name_zh, source_name = EXCLUDED.source_name, source_url = EXCLUDED.source_url;

INSERT INTO school_net_versions (school_net_id, admission_year, coverage_summary, source_name, source_url)
SELECT id, 2026, 'D-C2 最小参考版本；后续由管理员按年度维护。', '教育局小一入学统筹办法校网资料', 'https://www.edb.gov.hk/'
FROM school_nets
WHERE education_stage = 'PRIMARY' AND net_code IN ('12', '34', '91')
ON CONFLICT (school_net_id, admission_year) DO UPDATE SET
    coverage_summary = EXCLUDED.coverage_summary,
    source_name = EXCLUDED.source_name,
    source_url = EXCLUDED.source_url;

INSERT INTO mtr_stations(code,name_zh,name_en,line_name,latitude,longitude,source_name,source_url) VALUES
('CEN','中環','Central','荃灣線',22.2819,114.1583,'港铁站点公开资料（Demo 坐标）','https://www.mtr.com.hk/'),
('ADM','金鐘','Admiralty','港島線／荃灣線／南港島線／東鐵線',22.2799,114.1652,'港铁站点公开资料（Demo 坐标）','https://www.mtr.com.hk/'),
('TST','尖沙咀','Tsim Sha Tsui','荃灣線',22.2974,114.1722,'港铁站点公开资料（Demo 坐标）','https://www.mtr.com.hk/'),
('KOW','九龍','Kowloon','東涌線／機場快線',22.3049,114.1618,'港铁站点公开资料（Demo 坐标）','https://www.mtr.com.hk/'),
('SHT','沙田','Sha Tin','東鐵線',22.3819,114.1887,'港铁站点公开资料（Demo 坐标）','https://www.mtr.com.hk/'),
('TWS','荃灣西','Tsuen Wan West','屯馬線',22.3683,114.1092,'港铁站点公开资料（Demo 坐标）','https://www.mtr.com.hk/'),
('TCH','天水圍','Tin Shui Wai','屯馬線',22.4485,114.0045,'港铁站点公开资料（Demo 坐标）','https://www.mtr.com.hk/')
ON CONFLICT(code) DO UPDATE SET name_zh=EXCLUDED.name_zh,name_en=EXCLUDED.name_en,line_name=EXCLUDED.line_name,latitude=EXCLUDED.latitude,longitude=EXCLUDED.longitude,coordinate_version=1,source_name=EXCLUDED.source_name,source_url=EXCLUDED.source_url;

INSERT INTO mtr_stations(code,name_zh,name_en,line_name,latitude,longitude,source_name,source_url) VALUES
('HKG','香港','Hong Kong','東涌線／機場快線',22.2840,114.1580,'港鐵官方线路资料（Demo 坐标）','https://www.mtr.com.hk/'),
('ETX','尖東','East Tsim Sha Tsui','屯馬線',22.2950,114.1730,'港鐵官方线路资料（Demo 坐标）','https://www.mtr.com.hk/')
ON CONFLICT(code) DO UPDATE SET name_zh=EXCLUDED.name_zh,name_en=EXCLUDED.name_en,line_name=EXCLUDED.line_name,latitude=EXCLUDED.latitude,longitude=EXCLUDED.longitude,source_name=EXCLUDED.source_name,source_url=EXCLUDED.source_url;

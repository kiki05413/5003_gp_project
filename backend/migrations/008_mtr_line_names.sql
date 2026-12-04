ALTER TABLE mtr_stations ADD COLUMN IF NOT EXISTS line_name VARCHAR(200);

UPDATE mtr_stations SET line_name = CASE code
    WHEN 'CEN' THEN '荃湾线'
    WHEN 'ADM' THEN '港岛线／荃湾线／南港岛线／东铁线'
    WHEN 'TST' THEN '荃湾线'
    WHEN 'KOW' THEN '东涌线／机场快线'
    WHEN 'SHT' THEN '东铁线'
    WHEN 'TWS' THEN '屯马线'
    WHEN 'TCH' THEN '屯马线'
    ELSE '港铁线路'
END
WHERE line_name IS NULL OR line_name = '';

ALTER TABLE mtr_stations ALTER COLUMN line_name SET NOT NULL;

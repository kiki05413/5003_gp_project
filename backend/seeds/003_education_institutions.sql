INSERT INTO education_institutions(name_zh, education_stage) VALUES
('圣保罗男女中学', 'SECONDARY'), ('拔萃女书院', 'SECONDARY'), ('喇沙书院', 'SECONDARY'),
('玛利诺修院学校', 'PRIMARY'), ('英皇书院', 'SECONDARY'), ('沙田官立中学', 'SECONDARY'),
('香港大学', 'TERTIARY'), ('香港中文大学', 'TERTIARY'), ('香港科技大学', 'TERTIARY'), ('香港理工大学', 'TERTIARY')
ON CONFLICT(name_zh) DO NOTHING;

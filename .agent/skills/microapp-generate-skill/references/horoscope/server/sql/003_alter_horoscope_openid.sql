
-- 修改每日运势表，添加用户openid字段，使运势与用户相关
ALTER TABLE daily_horoscope 
ADD COLUMN is_generated TINYINT DEFAULT 1 COMMENT '是否已生成运势 0=未生成 1=已生成',
DROP INDEX idx_constellation_date,
ADD UNIQUE KEY idx_openid_constellation_date (openid, constellation, date),
ADD INDEX idx_constellation_date (constellation, date);


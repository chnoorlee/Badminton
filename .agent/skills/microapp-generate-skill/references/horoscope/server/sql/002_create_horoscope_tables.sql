-- 星座运势小程序数据库表结构

-- 用户星座信息表
CREATE TABLE IF NOT EXISTS user_constellation (
    id INT AUTO_INCREMENT PRIMARY KEY,
    openid VARCHAR(100) NOT NULL COMMENT '用户 openid',
    constellation VARCHAR(20) NOT NULL COMMENT '用户选择的星座',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_openid (openid)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户星座信息表';

-- 每日运势数据表
CREATE TABLE IF NOT EXISTS daily_horoscope (
    id INT AUTO_INCREMENT PRIMARY KEY,
    openid VARCHAR(100) NOT NULL DEFAULT '' COMMENT '用户 openid',
    constellation VARCHAR(20) NOT NULL COMMENT '星座',
    date DATE NOT NULL COMMENT '日期',
    summary TEXT COMMENT '运势总结',
    love_score INT NOT NULL DEFAULT 0 COMMENT '爱情运势分',
    career_score INT NOT NULL DEFAULT 0 COMMENT '事业运势分',
    wealth_score INT NOT NULL DEFAULT 0 COMMENT '财富运势分',
    study_score INT NOT NULL DEFAULT 0 COMMENT '学习运势分',
    social_score INT NOT NULL DEFAULT 0 COMMENT '人际运势分',
    suitable VARCHAR(255) COMMENT '宜事项',
    unsuitable VARCHAR(255) COMMENT '忌事项',
    lucky_item VARCHAR(100) COMMENT '幸运物',
    lucky_things_json JSON NULL COMMENT '幸运快照JSON：lucky_items(4条)+direction+time，每项name/url',
    lucky_time VARCHAR(20) COMMENT '幸运时辰',
    lucky_direction VARCHAR(20) COMMENT '幸运方位',
    love_desc TEXT COMMENT '爱情段落文案',
    career_desc TEXT COMMENT '事业段落文案',
    wealth_desc TEXT COMMENT '财富段落文案',
    love_trend VARCHAR(20) COMMENT '爱情趋势（上升/下降）',
    career_trend VARCHAR(20) COMMENT '事业趋势（上升/下降）',
    wealth_trend VARCHAR(20) COMMENT '财富趋势（上升/下降）',
    love_tag VARCHAR(50) COMMENT '爱情标签文案',
    career_tag VARCHAR(50) COMMENT '事业标签文案',
    wealth_tag VARCHAR(50) COMMENT '财富标签文案',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_openid_constellation_date (openid, constellation, date),
    KEY idx_constellation_date (constellation, date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='每日运势数据表';

-- 兼容历史库：若 daily_horoscope 已存在旧结构，补齐 LLM 段落字段
ALTER TABLE daily_horoscope
    ADD COLUMN love_desc TEXT NULL COMMENT '爱情段落文案' AFTER lucky_direction,
    ADD COLUMN career_desc TEXT NULL COMMENT '事业段落文案' AFTER love_desc,
    ADD COLUMN wealth_desc TEXT NULL COMMENT '财富段落文案' AFTER career_desc,
    ADD COLUMN love_trend VARCHAR(20) NULL COMMENT '爱情趋势（上升/下降）' AFTER wealth_desc,
    ADD COLUMN career_trend VARCHAR(20) NULL COMMENT '事业趋势（上升/下降）' AFTER love_trend,
    ADD COLUMN wealth_trend VARCHAR(20) NULL COMMENT '财富趋势（上升/下降）' AFTER career_trend,
    ADD COLUMN love_tag VARCHAR(50) NULL COMMENT '爱情标签文案' AFTER wealth_trend,
    ADD COLUMN career_tag VARCHAR(50) NULL COMMENT '事业标签文案' AFTER love_tag,
    ADD COLUMN wealth_tag VARCHAR(50) NULL COMMENT '财富标签文案' AFTER career_tag;

-- 兼容历史库：每日运势表增加「幸运事物池选中项」JSON
ALTER TABLE daily_horoscope
    ADD COLUMN lucky_things_json JSON NULL COMMENT '幸运快照：lucky_items+direction+time(name/url)' AFTER lucky_item;

-- 用户历史运势记录表
CREATE TABLE IF NOT EXISTS user_horoscope_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    openid VARCHAR(100) NOT NULL COMMENT '用户 openid',
    constellation VARCHAR(20) NOT NULL COMMENT '星座',
    date DATE NOT NULL COMMENT '日期',
    viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_openid_date (openid, date),
    KEY idx_constellation_date (constellation, date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户运势浏览历史表';

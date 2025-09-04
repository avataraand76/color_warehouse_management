-- MARK: xóa bảng
-- SET FOREIGN_KEY_CHECKS=0;
-- DROP TABLE tb_department;
-- DROP TABLE tb_warehouse;
-- DROP TABLE tb_location;
-- DROP TABLE tb_chemical;
-- DROP TABLE tb_chemical_location;
-- DROP TABLE tb_exim_ticket;
-- DROP TABLE tb_exim_details;
-- DROP TABLE tb_leftover_ticket;
-- DROP TABLE tb_leftover_details;
-- DROP TABLE tb_request_ticket;
-- DROP TABLE tb_request_details;
-- SET FOREIGN_KEY_CHECKS=1;

-- MARK: truncate bảng
-- SET FOREIGN_KEY_CHECKS=0;
-- TRUNCATE TABLE tb_department;
-- TRUNCATE TABLE tb_warehouse;
-- TRUNCATE TABLE tb_location;
-- TRUNCATE TABLE tb_chemical;
-- TRUNCATE TABLE tb_chemical_location;
-- TRUNCATE TABLE tb_exim_ticket;
-- TRUNCATE TABLE tb_exim_details;
-- TRUNCATE TABLE tb_leftover_ticket;
-- TRUNCATE TABLE tb_leftover_details;
-- TRUNCATE TABLE tb_request_ticket;
-- TRUNCATE TABLE tb_request_details;
-- SET FOREIGN_KEY_CHECKS=1;

-- MARK: phòng ban
create table tb_department
(
    -- primary
    id_department bigint not null auto_increment,
    uuid_department varchar(36) not null unique default (UUID()),
    
    -- properties
    name_department text, -- tên phòng ban
    
    -- key
    primary key (id_department),
    
    -- timestamp
    created_at timestamp default current_timestamp,
    created_by bigint default '0',
    updated_at timestamp default current_timestamp on update current_timestamp,
    updated_by bigint default '0'
);

-- MARK: kho
create table tb_warehouse
(
    -- primary
    id_warehouse bigint not null auto_increment,
    uuid_warehouse varchar(36) not null unique default (UUID()),
    
    -- foreign
    id_department bigint,
    uuid_department varchar(36),
    
    -- properties
    name_warehouse text, -- tên kho
    
    -- key
    primary key (id_warehouse),
    unique (id_warehouse, id_department),
    
    -- timestamp
    created_at timestamp default current_timestamp,
    created_by bigint default '0',
    updated_at timestamp default current_timestamp on update current_timestamp,
    updated_by bigint default '0'
);

-- MARK: vị trí lưu trữ
create table tb_location
(
    -- primary
    id_location bigint not null auto_increment,
    uuid_location varchar(36) not null unique default (UUID()),
    
    -- foreign
    id_warehouse bigint,
    uuid_warehouse varchar(36),

    -- properties
    barcode_location varchar(16),
    shelf varchar(10),
    tier varchar(10),
    divider varchar(10),
    
    -- key
    primary key (id_location),
    unique (id_warehouse, shelf, tier, divider),
    
    -- timestamp
    created_at timestamp default current_timestamp,
    created_by bigint default '0',
    updated_at timestamp default current_timestamp on update current_timestamp,
    updated_by bigint default '0'
);

-- MARK: hóa chất
create table tb_chemical
(
    -- primary
    id_chemical bigint not null auto_increment,
    uuid_chemical varchar(36) not null unique default (UUID()),
    
    -- properties
    name_chemical text,
    barcode_chemical varchar(16),
    hazard_warning text, -- cảnh báo nguy hại
    caution text, -- chú ý / mối nguy
    properties text, -- tính chất
    composition text, -- thành phần
    protective_requirements text, -- yêu cầu bảo hộ
    precaution_first_aid text, -- phòng ngừa và sơ cấp cứu
    preserve text, -- bảo quản
    manufacturer_name text, -- tên nhà cung cấp
    manufacturer_address text, -- địa chỉ nhà cung cấp
    manufacturer_phone text, -- sdt nhà cung cấp
    made_in text, -- sản xuất tại

    -- key
    primary key (id_chemical),
    
    -- timestamp
    created_at timestamp default current_timestamp,
    created_by bigint default '0',
    updated_at timestamp default current_timestamp on update current_timestamp,
    updated_by bigint default '0'
);

-- MARK: phiếu xuất nhập vận chuyển giữa các kho
create table tb_exim_ticket
(
    -- primary
    id_exim_ticket bigint not null auto_increment,
    uuid_exim_ticket varchar(36) not null unique default (UUID()),

    -- foreign
    from_warehouse_id bigint,
    from_warehouse_uuid varchar(36),
    to_warehouse_id bigint,
    to_warehouse_uuid varchar(36),
    
    -- properties
    type enum('import', 'export'),
    status enum('pending', 'in_transit', 'completed', 'cancelled') default 'pending',
    barcode_exim varchar(16),
    exported_by bigint,
    imported_by bigint,
    export_date date,
    import_date date,
    note text,
    
    -- key
    primary key (id_exim_ticket),

    -- timestamp
    created_at timestamp default current_timestamp,
    created_by bigint default '0',
    updated_at timestamp default current_timestamp on update current_timestamp,
    updated_by bigint default '0'
);

-- MARK: chi tiết phiếu xuất nhập vận chuyển giữa các kho
create table tb_exim_details
(
    -- primary
    id_exim_details bigint not null auto_increment,
    uuid_exim_details varchar(36) not null unique default (UUID()),

    -- foreign
    id_exim_ticket bigint,
    uuid_exim_ticket varchar(36),
    id_chemical bigint,
    uuid_chemical varchar(36),

    -- properties
    requested_quantity int,
    actually_quantity int,
    left_quantity int,

    -- key
    primary key (id_exim_details),
    unique (id_exim_ticket, id_chemical),
    
    -- timestamp
    created_at timestamp default current_timestamp,
    created_by bigint default '0',
    updated_at timestamp default current_timestamp on update current_timestamp,
    updated_by bigint default '0'
);

-- MARK: lô hóa chất tại vị trí lưu trữ
create table tb_chemical_location
(
    -- primary
    id_chemical_location bigint not null auto_increment,
    uuid_chemical_location varchar(36) not null unique default (UUID()),

    -- foreign
    id_location bigint,
    uuid_location varchar(36),
    id_exim_details bigint,
    uuid_exim_details varchar(36),

    -- properties
    quantity_chemical int,
    weight_chemical decimal(10,2),
    unit varchar(10) default 'kg',
    production_date date,
    expiration_date date,

    -- key
    primary key (id_chemical_location),
    unique (id_location, id_exim_details),

    -- timestamp
    created_at timestamp default current_timestamp,
    created_by bigint default '0',
    updated_at timestamp default current_timestamp on update current_timestamp,
    updated_by bigint default '0'
);

-- MARK: phiếu đề xuất mua
/*create table tb_request_ticket
(
    -- primary
    id_request_ticket bigint not null auto_increment,
    uuid_request_ticket varchar(36) not null unique default (UUID()),

    -- foreign
    id_fastwork bigint,

    -- properties
    request_date date,
    request_status enum('pending', 'in_progress', 'completed', 'cancelled') default 'pending',
    request_type enum('purchase', 'additional') default 'purchase',
    note text,

    -- key
    primary key (id_request_ticket),
    unique (id_fastwork),

    -- timestamp
    created_at timestamp default current_timestamp,
    created_by bigint default '0',
    updated_at timestamp default current_timestamp on update current_timestamp,
    updated_by bigint default '0'
);

-- MARK: chi tiết phiếu đề xuất mua 
create table tb_request_details
(
    -- primary
    id_request_details bigint not null auto_increment,
    uuid_request_details varchar(36) not null unique default (UUID()),

    -- foreign
    id_request_ticket bigint,
    uuid_request_ticket varchar(36),
    id_chemical bigint,
    uuid_chemical varchar(36),

    -- properties
    requested_quantity int,
    requested_weight decimal(10,2),

    -- key
    primary key (id_request_details),
    unique (id_request_ticket, id_chemical),

    -- timestamp
    created_at timestamp default current_timestamp,
    created_by bigint default '0',
    updated_at timestamp default current_timestamp on update current_timestamp,
    updated_by bigint default '0'
);*/

insert into tb_department (name_department) values 
('KHO CHÍNH'),
('PHÒNG MÀU'),
('PHÒNG KẾ HOẠCH');

insert into tb_chemical (name_chemical, barcode_chemical, hazard_warning, caution, properties, composition, protective_requirements, precaution_first_aid, preserve, manufacturer_name, manufacturer_address, manufacturer_phone, made_in) values 
('CHẤT 1', '1234567890123456', 'Dễ cháy', 'Tránh nguồn nhiệt', 'Chất lỏng dễ bay hơi', 'Hợp chất hữu cơ', 'Mang găng tay và kính bảo hộ', 'Nếu tiếp xúc da, rửa bằng xà phòng', 'Bảo quản nơi thoáng mát', 'Công ty Hóa chất ABC', '123 Đường A, TP.HCM', '0901234567', 'Việt Nam'),
('CHẤT 2', '1234567890123457', 'Ăn mòn', 'Tránh tiếp xúc trực tiếp', 'Chất lỏng ăn mòn', 'Hợp chất vô cơ', 'Mang găng cao su', 'Nếu dính mắt, rửa ngay bằng nước', 'Bảo quản trong bình kín', 'Công ty Hóa chất XYZ', '456 Đường B, Hà Nội', '0912345678', 'Trung Quốc'),
('CHẤT 3', '1234567890123458', 'Độc hại', 'Không hít trực tiếp', 'Chất bột', 'Hợp chất muối kim loại', 'Mang khẩu trang lọc độc', 'Nếu hít phải, đưa ra nơi thoáng khí', 'Bảo quản khô ráo', 'Công ty Hóa chất DEF', '789 Đường C, Đà Nẵng', '0923456789', 'Hàn Quốc'),
('CHẤT 4', '1234567890123459', 'Dễ cháy', 'Tránh nguồn nhiệt', 'Chất khí nén', 'Khí propane', 'Mang găng tay cách nhiệt', 'Nếu rò rỉ, di tản ngay', 'Bảo quản trong bình áp suất', 'Công ty Gas GHI', '321 Đường D, Hải Phòng', '0934567890', 'Nhật Bản'),
('CHẤT 5', '1234567890123460', 'Kích ứng da', 'Tránh tiếp xúc lâu', 'Chất lỏng', 'Dung môi hữu cơ', 'Mang quần áo bảo hộ', 'Nếu bị kích ứng, rửa sạch', 'Bảo quản trong chai thủy tinh', 'Công ty Hóa chất JKL', '654 Đường E, Cần Thơ', '0945678901', 'Mỹ'),
('CHẤT 6', '1234567890123461', 'Độc hại với môi trường', 'Không xả ra cống', 'Chất rắn', 'Muối kim loại nặng', 'Mang khẩu trang và găng tay', 'Nếu nuốt phải, đưa đến bệnh viện', 'Bảo quản trong thùng kín', 'Công ty Hóa chất MNO', '987 Đường F, Bình Dương', '0956789012', 'Đức'),
('CHẤT 7', '1234567890123462', 'Dễ cháy', 'Không để gần lửa', 'Chất lỏng dễ bay hơi', 'Ethanol', 'Mang găng tay chống hóa chất', 'Nếu dính da, rửa bằng nước', 'Bảo quản nơi mát', 'Công ty Hóa chất PQR', '159 Đường G, Đồng Nai', '0967890123', 'Pháp'),
('CHẤT 8', '1234567890123463', 'Ăn mòn', 'Tránh tiếp xúc với kim loại', 'Chất lỏng', 'Axit sulfuric', 'Mang găng cao su', 'Nếu dính da, rửa nhiều nước', 'Bảo quản trong can nhựa', 'Công ty Hóa chất STU', '753 Đường H, Long An', '0978901234', 'Singapore'),
('CHẤT 9', '1234567890123464', 'Độc hại', 'Không hít trực tiếp', 'Bột mịn', 'Bột chì', 'Mang khẩu trang lọc độc', 'Nếu hít phải, đưa ra nơi thoáng', 'Bảo quản nơi khô ráo', 'Công ty Hóa chất VWX', '852 Đường I, Bà Rịa', '0989012345', 'Malaysia'),
('CHẤT 10', '1234567890123465', 'Dễ cháy', 'Tránh nguồn nhiệt', 'Dung dịch', 'Hợp chất hữu cơ dễ cháy', 'Mang quần áo bảo hộ', 'Nếu dính mắt, rửa ngay', 'Bảo quản tránh ánh sáng', 'Công ty Hóa chất YZA', '951 Đường J, Tây Ninh', '0990123456', 'Thái Lan');

-- MARK: phiếu xử lý dư thừa
/*create table tb_leftover_ticket
(
    -- primary
    id_leftover_ticket bigint not null auto_increment,
    uuid_leftover_ticket varchar(36) not null unique default (UUID()),

    -- foreign
    id_exim_ticket bigint,
    uuid_exim_ticket varchar(36),

    -- properties
    barcode_leftover varchar(16),
    status enum('pending', 'in_progress', 'completed', 'cancelled') default 'pending',
    unprocessed_quantity int,
    unprocessed_weight decimal(10,2),
    created_date date,
    completed_date date,
    note text,

    -- key
    primary key (id_leftover_ticket),
    unique (id_exim_ticket),
    
    -- timestamp
    created_at timestamp default current_timestamp,
    created_by bigint default '0',
    updated_at timestamp default current_timestamp on update current_timestamp,
    updated_by bigint default '0'
);

-- MARK: chi tiết phiếu xử lý dư thừa, xử lí khi trả hàng dư
create table tb_leftover_details
(
    -- primary
    id_leftover_details bigint not null auto_increment,
    uuid_leftover_details varchar(36) not null unique default (UUID()),

    -- foreign
    id_leftover_ticket bigint,
    uuid_leftover_ticket varchar(36),
    id_chemical_location bigint,
    uuid_chemical_location varchar(36),

    -- properties
    leftover_quantity int,
    leftover_weight decimal(10,2),
    reason_leftover text,
    actual_processed_quantity int,
    actual_processed_weight decimal(10,2),

    -- key
    primary key (id_leftover_details),
    unique (id_leftover_ticket, id_chemical_location),
    
    -- timestamp
    created_at timestamp default current_timestamp,
    created_by bigint default '0',
    updated_at timestamp default current_timestamp on update current_timestamp,
    updated_by bigint default '0'
);*/
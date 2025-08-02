-- MARK: xóa bảng
-- SET FOREIGN_KEY_CHECKS=0;
-- DROP TABLE tb_chemical_lot_location;
-- DROP TABLE tb_chemical_details_information;
-- DROP TABLE tb_details_information;
-- DROP TABLE tb_chemical;
-- DROP TABLE tb_lot;
-- DROP TABLE tb_location;
-- DROP TABLE tb_warehouse;
-- DROP TABLE tb_department;
-- DROP TABLE tb_movement_details;
-- DROP TABLE tb_movement_ticket;
-- DROP TABLE tb_leftover_details;
-- DROP TABLE tb_leftover_ticket;
-- DROP TABLE tb_request_details;
-- DROP TABLE tb_request_ticket;
-- SET FOREIGN_KEY_CHECKS=1;

-- MARK: truncate bảng
-- SET FOREIGN_KEY_CHECKS=0;
-- TRUNCATE TABLE tb_chemical_lot_location;
-- TRUNCATE TABLE tb_chemical_details_information;
-- TRUNCATE TABLE tb_details_information;
-- TRUNCATE TABLE tb_chemical;
-- TRUNCATE TABLE tb_lot;
-- TRUNCATE TABLE tb_location;
-- TRUNCATE TABLE tb_warehouse;
-- TRUNCATE TABLE tb_department;
-- TRUNCATE TABLE tb_movement_details;
-- TRUNCATE TABLE tb_movement_ticket;
-- TRUNCATE TABLE tb_leftover_details;
-- TRUNCATE TABLE tb_leftover_ticket;
-- TRUNCATE TABLE tb_request_details;
-- TRUNCATE TABLE tb_request_ticket;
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
    id_department bigint not null,
    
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
    id_warehouse bigint not null,
    
    -- properties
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

-- MARK: lô hàng
create table tb_lot
(
    -- primary
    id_lot bigint not null auto_increment,
    uuid_lot varchar(36) not null unique default (UUID()),
    
    -- properties
    name_lot text,
    barcode_lot varchar(16),

    -- key
    primary key (id_lot),
    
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

    -- key
    primary key (id_chemical),
    
    -- timestamp
    created_at timestamp default current_timestamp,
    created_by bigint default '0',
    updated_at timestamp default current_timestamp on update current_timestamp,
    updated_by bigint default '0'
);

-- MARK: thông tin chi tiết hóa chất
create table tb_details_information
(
    -- primary
    id_details_information bigint not null auto_increment,
    uuid_details_information varchar(36) not null unique default (UUID()),

    -- properties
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
    primary key (id_details_information),
    
    -- timestamp
    created_at timestamp default current_timestamp,
    created_by bigint default '0',
    updated_at timestamp default current_timestamp on update current_timestamp,
    updated_by bigint default '0'
);

-- MARK: thông tin chi tiết của hóa chất
create table tb_chemical_details_information
(
    -- foreign
    id_chemical bigint not null,
    id_details_information bigint not null,

    -- key
    unique (id_chemical, id_details_information),

    -- timestamp
    created_at timestamp default current_timestamp,
    created_by bigint default '0',
    updated_at timestamp default current_timestamp on update current_timestamp,
    updated_by bigint default '0'
);

-- MARK: lô hóa chất tại vị trí lưu trữ
create table tb_chemical_lot_location
(
    -- primary
    id_chemical_lot_location bigint not null auto_increment,
    uuid_chemical_lot_location varchar(36) not null unique default (UUID()),

    -- foreign
    id_chemical bigint not null,
    id_lot bigint not null,
    id_location bigint not null,

    -- properties
    quantity_chemical int,
    weight_chemical decimal(10,2),
    unit varchar(10) default 'kg',
    production_date date,
    expiration_date date,

    -- key
    primary key (id_chemical_lot_location),
    unique (id_chemical, id_lot, id_location),

    -- timestamp
    created_at timestamp default current_timestamp,
    created_by bigint default '0',
    updated_at timestamp default current_timestamp on update current_timestamp,
    updated_by bigint default '0'
);

-- MARK: phiếu xuất nhập vận chuyển giữa các kho
create table tb_movement_ticket
(
    -- primary
    id_movement_ticket bigint not null auto_increment,
    uuid_movement_ticket varchar(36) not null unique default (UUID()),

    -- foreign
    from_warehouse_id bigint,
    to_warehouse_id bigint,
    
    -- properties
    type enum('import', 'transfer', 'export') default 'import',
    status enum('pending', 'in_transit', 'completed', 'cancelled') default 'pending',
    barcode_movement text,
    exported_by bigint,
    imported_by bigint,
    export_date date,
    import_date date,
    
    -- key
    primary key (id_movement_ticket),
    constraint chk_import_logic check (
        (type = 'import' and from_warehouse_id is null and to_warehouse_id is not null) or
        (type = 'transfer' and from_warehouse_id is not null and to_warehouse_id is not null) or
        (type = 'export' and to_warehouse_id is null and from_warehouse_id is not null)
    ),

    -- timestamp
    created_at timestamp default current_timestamp,
    created_by bigint default '0',
    updated_at timestamp default current_timestamp on update current_timestamp,
    updated_by bigint default '0'
);

-- MARK: chi tiết phiếu xuất nhập vận chuyển giữa các kho
create table tb_movement_details
(
    -- primary
    id_movement_details bigint not null auto_increment,
    uuid_movement_details varchar(36) not null unique default (UUID()),

    -- foreign
    id_movement_ticket bigint not null,
    id_chemical_lot_location bigint not null,

    -- properties
    requested_quantity int,
    actually_quantity int,
    left_quantity int,

    -- key
    primary key (id_movement_details),
    unique (id_movement_ticket, id_chemical_lot_location),
    
    -- timestamp
    created_at timestamp default current_timestamp,
    created_by bigint default '0',
    updated_at timestamp default current_timestamp on update current_timestamp,
    updated_by bigint default '0'
);

-- MARK: phiếu xử lý dư thừa
create table tb_leftover_ticket
(
    -- primary
    id_leftover_ticket bigint not null auto_increment,
    uuid_leftover_ticket varchar(36) not null unique default (UUID()),

    -- foreign
    id_movement_ticket bigint not null,

    -- properties
    barcode_leftover text,
    status enum('pending', 'in_progress', 'completed', 'cancelled') default 'pending',
    unprocessed_quantity int,
    unprocessed_weight decimal(10,2),
    created_date date,
    completed_date date,

    -- key
    primary key (id_leftover_ticket),
    unique (id_movement_ticket),
    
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
    id_leftover_ticket bigint not null,
    id_chemical_lot bigint not null,

    -- properties
    leftover_quantity int,
    leftover_weight decimal(10,2),
    reason_leftover text,
    actual_processed_quantity int,
    actual_processed_weight decimal(10,2),

    -- key
    primary key (id_leftover_details),
    unique (id_leftover_ticket, id_chemical_lot),
    
    -- timestamp
    created_at timestamp default current_timestamp,
    created_by bigint default '0',
    updated_at timestamp default current_timestamp on update current_timestamp,
    updated_by bigint default '0'
);

-- MARK: phiếu đề xuất mua
create table tb_request_ticket
(
    -- primary
    id_request_ticket bigint not null auto_increment,
    uuid_request_ticket varchar(36) not null unique default (UUID()),

    -- foreign
    id_fastwork bigint not null,

    -- properties
    request_date date,
    request_status enum('pending', 'in_progress', 'completed', 'cancelled') default 'pending',
    request_type enum('purchase', 'additional') default 'purchase',
    request_notes text,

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
    id_request_ticket bigint not null,
    id_chemical bigint not null,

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
);

insert into tb_department (name_department) values 
('KHO CHÍNH'),
('PHÒNG MÀU'),
('PHÒNG KẾ HOẠCH');

insert into tb_warehouse (name_warehouse, id_department) values 
('KHO CHÍNH', 1),
('KHO PHÒNG MÀU', 2);

insert into tb_location (shelf, tier, divider, id_warehouse) values 
('A', '1', '1', 1),
('B', '1', '1', 1),
('C', '1', '1', 1);

insert into tb_lot (name_lot, barcode_lot) values 
('LOT 1', '1234567890123456'),
('LOT 2', '1234567890123457'),
('LOT 3', '1234567890123458');

insert into tb_chemical (name_chemical, barcode_chemical) values 
('CHẤT 1', '1234567890123456'),
('CHẤT 2', '1234567890123457'),
('CHẤT 3', '1234567890123458');

insert into tb_details_information (hazard_warning, caution, properties, composition, protective_requirements, precaution_first_aid, preserve, manufacturer_name, manufacturer_address, manufacturer_phone, made_in) values 
('Cảnh báo nguy hại', 'Chú ý / mối nguy', 'Tính chất', 'Thành phần', 'Yêu cầu bảo hộ', 'Phòng ngừa và sơ cấp cứu', 'Bảo quản', 'Nhà cung cấp', 'Địa chỉ nhà cung cấp', 'Số điện thoại nhà cung cấp', 'Sản xuất tại');
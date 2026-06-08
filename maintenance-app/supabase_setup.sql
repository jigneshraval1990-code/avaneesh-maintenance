-- ============================================
-- AVANEESH MAINTENANCE APP — SUPABASE SETUP
-- Run this in Supabase > SQL Editor
-- ============================================

-- 1. Main maintenance records table
create table maintenance_records (
  id uuid default gen_random_uuid() primary key,
  unit text not null,
  block text not null check (block in ('A', 'B', 'Shops')),
  type text not null default 'Maintenance',
  amount numeric(10,2) not null default 0,
  remarks text,
  status text not null default 'pending' check (status in ('pending', 'paid', 'check')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 2. Auto-update updated_at on any row change
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_updated_at
before update on maintenance_records
for each row execute function update_updated_at();

-- 3. Row Level Security — public can read, only authenticated admin can write
alter table maintenance_records enable row level security;

create policy "Public read" on maintenance_records
  for select using (true);

create policy "Admin insert" on maintenance_records
  for insert with check (auth.role() = 'authenticated');

create policy "Admin update" on maintenance_records
  for update using (auth.role() = 'authenticated');

create policy "Admin delete" on maintenance_records
  for delete using (auth.role() = 'authenticated');

-- 4. Seed with existing data
insert into maintenance_records (unit, block, type, amount, remarks, status) values
('A-101','A','Maintenance',4500,'May-26 to June-26','pending'),
('A-102','A','Maintenance',0,'Fully Paid','paid'),
('A-201','A','Maintenance',0,'Fully Paid','paid'),
('A-202','A','Maintenance',4500,'May-26 to June-26','pending'),
('A-203','A','Maintenance',0,'Fully Paid','paid'),
('A-204','A','Maintenance',0,'Fully Paid','paid'),
('A-301','A','Maintenance',2500,'June-26','pending'),
('A-302','A','Maintenance',3000,'June-26','pending'),
('A-303','A','Maintenance',48500,'July-24 to June-26','pending'),
('A-304','A','Maintenance',6500,'Apr-26 to June-26','pending'),
('A-401','A','Maintenance',3000,'June-26','pending'),
('A-402','A','Maintenance',3000,'June-26','pending'),
('A-403','A','Maintenance',2500,'June-26','pending'),
('A-404','A','Maintenance',0,'Fully Paid','paid'),
('A-501','A','Maintenance',2500,'June-26','pending'),
('A-502','A','Maintenance',2500,'June-26','pending'),
('A-503','A','Maintenance',2500,'June-26','pending'),
('A-504','A','Maintenance',6500,'Apr-26 to June-26','pending'),
('A-601','A','Maintenance',0,'Fully Paid','paid'),
('A-602','A','Maintenance',2500,'June-26','pending'),
('A-603','A','Maintenance',0,'Fully Paid','paid'),
('A-604','A','Maintenance',3000,'June-26','pending'),
('A-701','A','Maintenance',0,'Fully Paid','paid'),
('A-702','A','Maintenance',3000,'June-26','pending'),
('A-703','A','Maintenance',0,'Fully Paid','paid'),
('A-704','A','Maintenance',0,'Fully Paid','paid'),
('A-801','A','Maintenance',2500,'June-26','pending'),
('A-802','A','Maintenance',0,'Fully Paid','paid'),
('A-803/804','A','Maintenance',5000,'June-26','pending'),
('A-901','A','Maintenance',0,'Fully Paid','paid'),
('A-902','A','Maintenance',0,'Fully Paid','paid'),
('A-903','A','Maintenance',2500,'June-26','pending'),
('A-904','A','Maintenance',3000,'June-26','pending'),
('A-1001','A','Maintenance',2500,'June-26','pending'),
('A-1002','A','Maintenance',3000,'June-26','pending'),
('A-1003','A','Maintenance',0,'Fully Paid','paid'),
('A-1004','A','Maintenance',4500,'May-26 to June-26','pending'),
('A-1101','A','Maintenance',0,'Fully Paid','paid'),
('A-1102','A','Maintenance',5500,'May-26 to June-26','pending'),
('A-1103','A','Maintenance',2500,'June-26','pending'),
('A-1104','A','Maintenance',0,'Fully Paid','paid'),
('A-1201','A','Maintenance',0,'Fully Paid','paid'),
('A-1202','A','Maintenance',3000,'June-26','pending'),
('A-1203','A','Maintenance',0,'Fully Paid','paid'),
('A-1204','A','Maintenance',0,'Fully Paid','paid'),
('A-1302','A','Maintenance',0,'Fully Paid','paid'),
('A-1303','A','Maintenance',6500,'Apr-26 to June-26','pending'),
('B-101','B','Maintenance',3000,'June-26','pending'),
('B-102','B','Maintenance',2500,'June-26','pending'),
('B-201','B','Maintenance',3000,'June-26','pending'),
('B-202','B','Maintenance',13000,'Feb-26 to June-26','pending'),
('B-203','B','Maintenance',4500,'May-26 to June-26','pending'),
('B-204','B','Maintenance',0,'Fully Paid','paid'),
('B-301','B','Maintenance',45000,'Feb-24 to Sep-25','pending'),
('B-301','B','Transfer',50000,'Transfer Fee','pending'),
('B-302','B','Maintenance',14500,'Dec-25 to June-26','pending'),
('B-303','B','Maintenance',0,'Fully Paid','paid'),
('B-304','B','Maintenance',4500,'May-26 to June-26','pending'),
('B-401','B','Maintenance',3000,'June-26','pending'),
('B-402','B','Maintenance',0,'Fully Paid','paid'),
('B-403','B','Maintenance',2500,'June-26','pending'),
('B-404','B','Maintenance',8500,'Mar-26 to June-26','pending'),
('B-501','B','Maintenance',68000,'Aug-23 to May-26','pending'),
('B-502','B','Maintenance',3000,'June-26','pending'),
('B-503','B','Maintenance',8500,'Mar-26 to June-26','pending'),
('B-504','B','Maintenance',0,'Fully Paid','paid'),
('B-601','B','Maintenance',6500,'Apr-26 to June-26','pending'),
('B-602','B','Maintenance',3000,'June-26','pending'),
('B-603','B','Maintenance',2500,'June-26','pending'),
('B-604','B','Maintenance',0,'Fully Paid','paid'),
('B-701','B','Maintenance',4500,'May-26 to June-26','pending'),
('B-702','B','Maintenance',4500,'May-26 to June-26','pending'),
('B-703','B','Maintenance',2500,'June-26','pending'),
('B-704','B','Maintenance',0,'Fully Paid','paid'),
('B-801','B','Maintenance',8500,'Mar-26 to June-26','pending'),
('B-802','B','Maintenance',4500,'May-26 to June-26','pending'),
('B-803','B','Maintenance',30500,'Apr-25 to June-26','pending'),
('B-804','B','Maintenance',0,'Fully Paid','paid'),
('B-901','B','Maintenance',3000,'June-26','pending'),
('B-902','B','Maintenance',2500,'June-26','pending'),
('B-903','B','Maintenance',3000,'June-26','pending'),
('B-904','B','Maintenance',2500,'June-26','pending'),
('B-1001','B','Maintenance',5500,'May-26 to June-26','pending'),
('B-1002','B','Maintenance',25500,'Jul-25 to June-26','pending'),
('B-1003','B','Maintenance',0,'Fully Paid','paid'),
('B-1004','B','Maintenance',0,'Fully Paid','paid'),
('B-1101/1102','B','Maintenance',12000,'Apr-26 to June-26','pending'),
('B-1103','B','Transfer',25000,'Transfer Fee','pending'),
('B-1104','B','Maintenance',5500,'May-26 to June-26','pending'),
('B-1201','B','Maintenance',0,'Fully Paid','paid'),
('B-1202','B','Maintenance',2500,'June-26','pending'),
('B-1203','B','Maintenance',0,'Fully Paid','paid'),
('B-1204','B','Maintenance',0,'Fully Paid','paid'),
('B-1302','B','Maintenance',0,'Fully Paid','paid'),
('B-1303','B','Maintenance',2500,'June-26','pending'),
('A-104','Shops','Maintenance',92500,'','pending'),
('B-104','Shops','Maintenance',4500,'','pending'),
('Shop-1','Shops','Maintenance',0,'Need to Check','check'),
('Shop-2','Shops','Maintenance',0,'Need to Check','check'),
('Shop-3','Shops','Maintenance',0,'Fully Paid','paid'),
('Shop-4','Shops','Maintenance',2000,'June-26','pending'),
('Shop-5','Shops','Maintenance',0,'Fully Paid','paid'),
('Shop-6','Shops','Maintenance',0,'Need to Check','check'),
('Shop-7','Shops','Maintenance',0,'Need to Check','check'),
('Shop-8','Shops','Maintenance',0,'Need to Check','check'),
('Shop-9','Shops','Maintenance',0,'Need to Check','check'),
('Shop-10','Shops','Maintenance',0,'Need to Check','check'),
('Shop-11','Shops','Maintenance',0,'Need to Check','check'),
('Shop-12','Shops','Maintenance',0,'Need to Check','check'),
('FF-101','Shops','Maintenance',75750,'','pending'),
('FF-102','Shops','Maintenance',75750,'','pending'),
('FF-103','Shops','Maintenance',75750,'','pending'),
('FF-104','Shops','Maintenance',0,'Need to Check','check'),
('FF-105','Shops','Maintenance',0,'Need to Check','check'),
('FF-106','Shops','Maintenance',0,'Need to Check','check');

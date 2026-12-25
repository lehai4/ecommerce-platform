/** The 34 provinces and cities since 1 July 2025. The largest cities come first. */
const CITIES = ["TP. Hồ Chí Minh", "Hà Nội", "Đà Nẵng", "Hải Phòng", "Cần Thơ", "Huế"];

export const PROVINCES = [
  ...CITIES,
  "An Giang",
  "Bắc Ninh",
  "Cà Mau",
  "Cao Bằng",
  "Đắk Lắk",
  "Điện Biên",
  "Đồng Nai",
  "Đồng Tháp",
  "Gia Lai",
  "Hà Tĩnh",
  "Hưng Yên",
  "Khánh Hòa",
  "Lai Châu",
  "Lạng Sơn",
  "Lào Cai",
  "Lâm Đồng",
  "Nghệ An",
  "Ninh Bình",
  "Phú Thọ",
  "Quảng Ngãi",
  "Quảng Ninh",
  "Quảng Trị",
  "Sơn La",
  "Tây Ninh",
  "Thái Nguyên",
  "Thanh Hóa",
  "Tuyên Quang",
  "Vĩnh Long",
];

/** The parts of a saved address, to edit it. One written another way stays whole in `street`. */
export function splitAddress(address: string) {
  const parts = address.split(", ");
  const province = parts[parts.length - 1];
  return parts.length >= 3 && PROVINCES.includes(province)
    ? { street: parts.slice(0, -2).join(", "), ward: parts[parts.length - 2], province }
    : { street: address, ward: "", province: "" };
}

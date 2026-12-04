"""Small deterministic translations for demo/reference data.

The project intentionally uses simulated estate data. These mappings keep the
English UI useful without pretending that a machine translation is an official
address source.
"""

import re

ESTATE_PARTS = {
    "太古": "Taikoo", "海怡": "South Horizons", "康怡": "Kornhill", "嘉湖": "Kingswood",
    "美孚": "Mei Foo", "杏花": "Heng Fa", "黄埔": "Whampoa", "丽港": "Lagunavista",
    "沙田": "Sha Tin", "将军澳": "Tseung Kwan O", "盈翠": "Bal", "蓝湾": "Bal Bay",
    "君汇": "君汇", "都会": "Metropolis", "新都城": "Metro City", "花园": "Garden",
    "新城": "New Town", "雅苑": "Court", "半岛": "Peninsula", "中心": "Centre",
    "湾": "Bay", "汇": "Harbour", "广场": "Plaza",
}

ADDRESS_PARTS = {
    "香港岛": "Hong Kong Island", "九龙": "Kowloon", "新界": "New Territories",
    "轩尼诗道": "Hennessy Road", "皇后大道中": "Queen's Road Central", "英皇道": "King's Road",
    "干诺道中": "Connaught Road Central", "跑马地道": "Happy Valley Road", "弥敦道": "Nathan Road",
    "太子道西": "Prince Edward Road West", "亚皆老街": "Argyle Street",
    "土瓜湾道": "To Kwa Wan Road", "观塘道": "Kwun Tong Road",
    "沙田正街": "Sha Tin Centre Street", "大涌桥路": "Tai Chung Kiu Road",
    "屯门乡事会路": "Tuen Mun Heung Sze Wui Road", "青山公路": "Castle Peak Road",
    "大埔太和路": "Tai Po Tai Wo Road",
}

LINE_NAMES = {
    "观塘线": "Kwun Tong Line", "荃湾线": "Tsuen Wan Line", "港岛线": "Island Line",
    "将军澳线": "Tseung Kwan O Line", "南港岛线": "South Island Line", "东涌线": "Tung Chung Line",
    "机场快线": "Airport Express", "东铁线": "East Rail Line", "屯马线": "Tuen Ma Line",
    "迪士尼线": "Disneyland Resort Line", "迪士尼線": "Disneyland Resort Line",
    "高速鐵路": "High Speed Rail",
    "觀塘線": "Kwun Tong Line", "荃灣線": "Tsuen Wan Line", "港島線": "Island Line",
    "將軍澳線": "Tseung Kwan O Line", "南港島線": "South Island Line", "東涌線": "Tung Chung Line",
    "機場快線": "Airport Express", "東鐵線": "East Rail Line", "屯馬線": "Tuen Ma Line",
}


def estate_name_en(name: str | None) -> str | None:
    if not name:
        return None
    for source, target in ESTATE_PARTS.items():
        if name.startswith(source):
            suffix = name[len(source):]
            return f"{target} {ESTATE_PARTS.get(suffix, suffix)}".strip()
    return name


def address_en(address: str | None) -> str | None:
    if not address:
        return None
    result = address
    for source, target in ADDRESS_PARTS.items():
        result = result.replace(source, f"{target} ")
    result = re.sub(r"\s+", " ", result).strip()
    return re.sub(r"(\d+)号", r"No. \1", result)


def line_name_en(line_name: str | None) -> str | None:
    if not line_name:
        return None
    parts = (part.strip() for part in line_name.replace("/", "／").split("／"))
    return " / ".join(LINE_NAMES.get(part, part) for part in parts)

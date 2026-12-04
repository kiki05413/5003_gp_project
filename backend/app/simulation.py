# ruff: noqa: E501
import random
from dataclasses import asdict, dataclass


@dataclass(frozen=True)
class EstateSeed:
    name_zh: str
    address_text: str
    bedrooms: int
    area: int
    age: int
    rent_prices: tuple[int, ...]
    sale_prices: tuple[int, ...]
    education_names: tuple[str, ...]
    latitude: float
    longitude: float
    region_code: str = "HKI"
    school_net_code: str = "12"
    admission_year: int = 2026
    education_stage: str = "PRIMARY"


ESTATE_PREFIXES = (
    "太古", "海怡", "康怡", "嘉湖", "美孚", "杏花", "黄埔", "丽港", "沙田", "将军澳",
    "盈翠", "蓝湾", "君汇", "都会", "新都城",
)
ESTATE_SUFFIXES = ("花园", "新城", "雅苑", "半岛", "中心", "湾", "汇", "广场")
EDUCATION_POOL = (
    "圣保罗男女中学", "拔萃女书院", "喇沙书院", "玛利诺修院学校", "英皇书院",
    "沙田官立中学", "香港大学", "香港中文大学", "香港科技大学", "香港理工大学",
)
REGION_BOUNDS = {"HKI": (22.2500, 22.3050, 114.1400, 114.2300), "KLN": (22.3000, 22.3600, 114.1450, 114.2300), "NT": (22.3600, 22.4700, 113.9900, 114.2600)}
REGION_ADDRESS_PREFIXES = {"HKI": "香港岛", "KLN": "九龙", "NT": "新界"}
# Streets are real Hong Kong streets. Estate and street numbers remain generated Demo data.
STREETS_BY_REGION = {
    "HKI": ("轩尼诗道", "皇后大道中", "英皇道", "干诺道中", "跑马地道"),
    "KLN": ("弥敦道", "太子道西", "亚皆老街", "土瓜湾道", "观塘道"),
    "NT": ("沙田正街", "大涌桥路", "屯门乡事会路", "青山公路", "大埔太和路"),
}


def build_preview(
    parameters: dict[str, object], randomize: set[str] | None = None
) -> list[EstateSeed]:
    rng = random.Random(int(parameters["seed"]))
    random_fields = randomize or set()
    estates: list[EstateSeed] = []
    names: set[str] = set()
    region_codes = [str(code) for code in parameters.get("_region_codes", [parameters["region_code"]])]
    school_nets = parameters.get("_school_nets", [{
        "net_code": str(parameters["school_net_code"]),
        "admission_year": int(parameters["admission_year"]),
        "education_stage": str(parameters.get("education_stage", "PRIMARY")),
    }])
    for index in range(1, int(parameters["estate_count"]) + 1):
        region_code = rng.choice(region_codes)
        school_net = rng.choice(school_nets)
        streets = STREETS_BY_REGION.get(region_code, STREETS_BY_REGION["HKI"])
        address_prefix = REGION_ADDRESS_PREFIXES.get(region_code, REGION_ADDRESS_PREFIXES["HKI"])
        bedrooms, area, age = rng.randint(1, 4), rng.randint(320, 950), rng.randint(1, 45)
        rent_count = rng.randint(1, 3) if "rentals_per_estate" in random_fields else int(parameters["rentals_per_estate"])
        sale_count = rng.randint(1, 3) if "sales_per_estate" in random_fields else int(parameters["sales_per_estate"])
        rents = tuple(
            rng.randint(int(parameters["rent_min"]), int(parameters["rent_max"]))
            for _ in range(rent_count)
        )
        sales = tuple(
            rng.randint(int(parameters["sale_min"]), int(parameters["sale_max"]))
            for _ in range(sale_count)
        )
        name = f"{rng.choice(ESTATE_PREFIXES)}{rng.choice(ESTATE_SUFFIXES)}"
        while name in names:
            name = f"{rng.choice(ESTATE_PREFIXES)}{rng.choice(ESTATE_SUFFIXES)}"
        names.add(name)
        institution_names = tuple(str(name) for name in parameters.get("_institution_names", []))
        schools = tuple(rng.sample(institution_names, k=min(3, len(institution_names)))) if institution_names else tuple(rng.sample(EDUCATION_POOL, k=3))
        south, north, west, east = REGION_BOUNDS.get(region_code, REGION_BOUNDS["HKI"])
        address = f"{address_prefix}{rng.choice(streets)}{rng.randint(1, 999)}号"
        estates.append(EstateSeed(
            name, address, bedrooms, area, age, rents, sales, schools,
            round(rng.uniform(south, north), 6), round(rng.uniform(west, east), 6),
            region_code, str(school_net["net_code"]), int(school_net["admission_year"]),
            str(school_net.get("education_stage", "PRIMARY")),
        ))
    return estates


def preview_payload(
    parameters: dict[str, object], estates: list[EstateSeed] | None = None,
    randomize: set[str] | None = None,
) -> dict[str, object]:
    preview_estates = estates if estates is not None else build_preview(parameters, randomize)
    return {
        "replacement_scope": "REGION_AND_SCHOOL_NET",
        "estate_count": len(preview_estates),
        "listing_count": sum(len(item.rent_prices) + len(item.sale_prices) for item in preview_estates),
        "samples": [asdict(item) for item in preview_estates],
    }

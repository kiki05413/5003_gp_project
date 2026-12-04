from app.localization import address_en, estate_name_en, line_name_en


def test_demo_reference_values_have_english_fallbacks():
    assert estate_name_en("太古花园") == "Taikoo Garden"
    assert estate_name_en("盈翠湾") == "Bal Bay"
    assert address_en("香港岛英皇道88号") == "Hong Kong Island King's Road No. 88"
    assert line_name_en("港岛线") == "Island Line"

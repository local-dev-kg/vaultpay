cmake_minimum_required(VERSION 3.22)
project(vaultcrypto VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

find_package(OpenSSL REQUIRED)
find_package(LibXml2 REQUIRED)
find_package(yaml-cpp REQUIRED)
find_package(CURL REQUIRED)
find_package(libzip REQUIRED)
find_package(nlohmann_json REQUIRED)

add_library(vaultcrypto SHARED
    src/crypto.cpp
    src/xml_parser.cpp
    src/yaml_parser.cpp
    src/validator.cpp
    src/archiver.cpp
    src/http_client.cpp
    src/template_engine.cpp
    src/command.cpp
    src/path_utils.cpp
    src/serializer.cpp
    src/eval.cpp
)

target_include_directories(vaultcrypto PUBLIC
    ${CMAKE_CURRENT_SOURCE_DIR}/include
)

target_link_libraries(vaultcrypto
    PUBLIC
        OpenSSL::SSL OpenSSL::Crypto
        LibXml2::LibXml2
        yaml-cpp::yaml-cpp
        CURL::libcurl
        libzip::zip
        nlohmann_json::nlohmann_json
)

# Tests
enable_testing()
find_package(GTest REQUIRED)

add_executable(vaultcrypto_tests tests/test_crypto.cpp)
target_link_libraries(vaultcrypto_tests
    PRIVATE vaultcrypto GTest::gtest_main
)
add_test(NAME VaultCryptoTests COMMAND vaultcrypto_tests)

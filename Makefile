.PHONY: all check lint test build web ci badges clean

all: ci

check:
	up check src/main.up

lint:
	up lint src/ tests/ agent/src/ agent/tests/

test:
	up test --coverage --min-coverage 95 --no-color --no-cache tests/ agent/tests/

build:
	./scripts/build_single.sh dist/upstudio -O3

web:
	cd website && npm run build && npm run verify

ci:
	./scripts/test_all.sh

badges:
	./scripts/test_all.sh --update-badges

clean:
	rm -rf dist/

from collections import defaultdict, deque
from collections.abc import Callable
from threading import Lock
from time import monotonic


class FailureLimiter:
    """Limita tentativas erradas de login em uma janela de tempo.

    Guarda em memória, o que basta para um processo. Com vários, troque por Redis.
    """

    def __init__(
        self, limit: int, window_seconds: float, clock: Callable[[], float] = monotonic
    ) -> None:
        self._limit = limit
        self._window = window_seconds
        self._clock = clock
        self._failures: dict[str, deque[float]] = defaultdict(deque)
        self._lock = Lock()

    def _prune(self, key: str) -> deque[float]:
        failures = self._failures[key]
        while failures and failures[0] <= self._clock() - self._window:
            failures.popleft()
        return failures

    def is_blocked(self, key: str) -> bool:
        with self._lock:
            blocked = len(self._prune(key)) >= self._limit
            if not self._failures[key]:
                del self._failures[key]
            return blocked

    def add_failure(self, key: str) -> None:
        with self._lock:
            self._prune(key).append(self._clock())

    def reset(self, key: str | None = None) -> None:
        with self._lock:
            if key is None:
                self._failures.clear()
            else:
                self._failures.pop(key, None)

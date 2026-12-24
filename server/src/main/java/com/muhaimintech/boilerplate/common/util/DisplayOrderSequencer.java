package com.muhaimintech.boilerplate.common.util;

import java.util.ArrayList;
import java.util.List;
import java.util.function.ObjIntConsumer;
import java.util.function.ToIntFunction;
import java.util.function.ToLongFunction;

/**
 * Maintains dense 1-based display_order sequencing whenever an entity is inserted,
 * moved to a different position, or removed.
 */
public final class DisplayOrderSequencer {

    private DisplayOrderSequencer() {
    }

    /**
     * Places a newly created entity at {@code requestedOrder} (or appends at the end if {@code <= 0})
     * and shifts all subsequent entities cleanly into consecutive {@code 1..N} slots.
     */
    public static <T> List<T> insertAndCompact(
            List<T> existingOrdered,
            T createdEntity,
            int requestedOrder,
            ToIntFunction<T> orderGetter,
            ObjIntConsumer<T> orderSetter
    ) {
        List<T> queue = new ArrayList<>(existingOrdered);
        int slot = requestedOrder <= 0
                ? queue.size() + 1
                : Math.max(1, Math.min(requestedOrder, queue.size() + 1));
        queue.add(slot - 1, createdEntity);
        compactRemaining(queue, orderGetter, orderSetter);
        return queue;
    }

    /**
     * Adjusts {@code existingOrdered} when updating {@code target}. If the entity's order changed,
     * moves it to the clamped {@code requestedOrder} and shifts neighboring rows accordingly;
     * if unchanged, preserves relative ordering while closing any numeric gaps.
     */
    public static <T> List<T> updateAndCompact(
            List<T> existingOrdered,
            T target,
            int previousOrder,
            int previousIndex,
            int requestedOrder,
            ToLongFunction<T> idGetter,
            ToIntFunction<T> orderGetter,
            ObjIntConsumer<T> orderSetter
    ) {
        long targetId = idGetter.applyAsLong(target);
        List<T> others = new ArrayList<>(existingOrdered.size());
        for (T item : existingOrdered) {
            if (idGetter.applyAsLong(item) != targetId) {
                others.add(item);
            }
        }

        int slot;
        if (requestedOrder == previousOrder && previousIndex >= 0) {
            slot = Math.max(1, Math.min(previousIndex + 1, others.size() + 1));
        } else {
            slot = Math.max(1, Math.min(requestedOrder, others.size() + 1));
        }

        others.add(slot - 1, target);
        compactRemaining(others, orderGetter, orderSetter);
        return others;
    }

    /** Closes any numbering gaps across remaining entities into consecutive {@code 1..N} positions. */
    public static <T> void compactRemaining(
            List<T> orderedRemaining,
            ToIntFunction<T> orderGetter,
            ObjIntConsumer<T> orderSetter
    ) {
        for (int i = 0; i < orderedRemaining.size(); i++) {
            int expected = i + 1;
            T item = orderedRemaining.get(i);
            if (orderGetter.applyAsInt(item) != expected) {
                orderSetter.accept(item, expected);
            }
        }
    }
}

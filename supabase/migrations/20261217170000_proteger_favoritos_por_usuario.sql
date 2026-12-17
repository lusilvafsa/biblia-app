-- Impede que policies permissivas antigas ampliem acesso a favoritos alheios.
-- Acesso direto permitido apenas a sessões autenticadas e ao próprio user_id.
ALTER TABLE public.user_favorites ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS user_favorites_owner_access ON public.user_favorites;
CREATE POLICY user_favorites_owner_access
    ON public.user_favorites
    AS PERMISSIVE
    FOR ALL
    TO authenticated
    USING ((select auth.uid()) = user_id)
    WITH CHECK ((select auth.uid()) = user_id);

-- Policies RESTRICTIVE são combinadas com AND e limitam policies permissivas
-- preexistentes que possam ter sido criadas fora das migrations versionadas.
DROP POLICY IF EXISTS user_favorites_owner_guard ON public.user_favorites;
CREATE POLICY user_favorites_owner_guard
    ON public.user_favorites
    AS RESTRICTIVE
    FOR ALL
    TO authenticated
    USING ((select auth.uid()) = user_id)
    WITH CHECK ((select auth.uid()) = user_id);
